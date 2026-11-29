/**
 * Base Scraper Interface & Framework
 * Each source implements the ScraperModule interface
 */

export interface RawOpportunity {
  title: string;
  description: string;
  organizer: string;
  url: string;
  sourceId: string;
  rawDeadline?: string | Date;
  rawStartDate?: string | Date;
  rawEndDate?: string | Date;
}

export interface ScraperModule {
  /** Unique identifier for this scraper */
  id: string;
  /** Human-readable name */
  name: string;
  /** Fetch opportunities from source */
  fetch(): Promise<RawOpportunity[]>;
  /** Optional: validate source is reachable */
  healthCheck?(): Promise<boolean>;
}

export interface ScraperResult {
  scraperId: string;
  success: boolean;
  opportunities: RawOpportunity[];
  error?: string;
  durationMs: number;
  timestamp: Date;
}

export interface IngestionConfig {
  /** Maximum concurrent scrapers */
  maxConcurrency: number;
  /** Timeout per scraper in ms */
  timeoutMs: number;
  /** Whether to continue on individual scraper failure */
  continueOnError: boolean;
}

const DEFAULT_CONFIG: IngestionConfig = {
  maxConcurrency: 3,
  timeoutMs: 30000,
  continueOnError: true,
};

/**
 * Run a single scraper with timeout and error handling
 */
async function runScraper(
  scraper: ScraperModule,
  config: IngestionConfig
): Promise<ScraperResult> {
  const start = Date.now();
  try {
    const opportunities = await Promise.race([
      scraper.fetch(),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`Timeout after ${config.timeoutMs}ms`)), config.timeoutMs)
      ),
    ]);
    return {
      scraperId: scraper.id,
      success: true,
      opportunities,
      durationMs: Date.now() - start,
      timestamp: new Date(),
    };
  } catch (error) {
    return {
      scraperId: scraper.id,
      success: false,
      opportunities: [],
      error: error instanceof Error ? error.message : String(error),
      durationMs: Date.now() - start,
      timestamp: new Date(),
    };
  }
}

/**
 * Run all enabled scrapers with concurrency control
 */
export async function runAllScrapers(
  scrapers: ScraperModule[],
  config: Partial<IngestionConfig> = {}
): Promise<ScraperResult[]> {
  const mergedConfig = { ...DEFAULT_CONFIG, ...config };
  const results: ScraperResult[] = [];

  // Process in batches for concurrency control
  for (let i = 0; i < scrapers.length; i += mergedConfig.maxConcurrency) {
    const batch = scrapers.slice(i, i + mergedConfig.maxConcurrency);
    const batchResults = await Promise.all(
      batch.map(s => runScraper(s, mergedConfig))
    );
    results.push(...batchResults);

    // Log batch completion
    console.log(`[Ingestion] Batch ${Math.floor(i / mergedConfig.maxConcurrency) + 1} completed:`, batchResults.map(r => ({
      scraper: r.scraperId,
      success: r.success,
      count: r.opportunities.length,
      error: r.error,
    })));
  }

  return results;
}

/**
 * Deduplicate opportunities by normalized title + organizer + deadline
 */
export function deduplicateOpportunities(opportunities: RawOpportunity[]): RawOpportunity[] {
  const seen = new Map<string, RawOpportunity>();

  for (const opp of opportunities) {
    const key = generateDedupeKey(opp);
    const existing = seen.get(key);

    if (!existing) {
      seen.set(key, opp);
    } else {
      // Keep the one with more complete data (longer description)
      if (opp.description.length > existing.description.length) {
        seen.set(key, opp);
      }
    }
  }

  return Array.from(seen.values());
}

function generateDedupeKey(opp: RawOpportunity): string {
  const normTitle = normalizeForDedupe(opp.title);
  const normOrg = normalizeForDedupe(opp.organizer);
  const deadlineStr = opp.rawDeadline
    ? new Date(opp.rawDeadline).toISOString().split("T")[0]
    : "nodeadline";
  return `${normTitle}|${normOrg}|${deadlineStr}`;
}

function normalizeForDedupe(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ")
    .replace(/\b(202[0-9]|hackathon|contest|challenge|workshop|internship|scholarship)\b/g, "")
    .trim();
}

/**
 * Registry of all available scrapers
 */
export const scraperRegistry = new Map<string, ScraperModule>();

export function registerScraper(scraper: ScraperModule) {
  scraperRegistry.set(scraper.id, scraper);
}

export function getScraper(id: string): ScraperModule | undefined {
  return scraperRegistry.get(id);
}

export function getAllScrapers(): ScraperModule[] {
  return Array.from(scraperRegistry.values());
}

export function getEnabledScrapers(): ScraperModule[] {
  // In production, this would check DB for enabled sources
  return getAllScrapers();
}