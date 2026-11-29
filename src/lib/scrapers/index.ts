import { db } from "../db";
import {
  ScraperModule,
  RawOpportunity,
  runAllScrapers,
  deduplicateOpportunities,
} from "./base";
import { categorizeOpportunity, computeDedupeHash } from "../categorizer";
import { categorizeWithRules } from "../categorizer";

// Import all scraper modules to register them
import "./codeforces";
import "./devpost";
import "./github_jobs";

import { getAllScrapers } from "./base";

/**
 * Main ingestion pipeline
 * 1. Runs all enabled scrapers
 * 2. Deduplicates results
 * 3. Categorizes each opportunity
 * 4. Stores in database (pending for auto-ingested, approved for manual)
 * 5. Updates source last_run status
 */
export async function runIngestionPipeline(): Promise<{
  totalFetched: number;
  totalNew: number;
  totalDuplicates: number;
  totalErrors: number;
  results: Array<{
    sourceId: string;
    sourceName: string;
    fetched: number;
    inserted: number;
    duplicates: number;
    errors: string[];
  }>;
}> {
  console.log("[Ingestion] Starting pipeline...");

  const scrapers = getAllScrapers();
  console.log(`[Ingestion] Running ${scrapers.length} scrapers:`, scrapers.map(s => s.id));

  // Build a map from scraper ID -> Source record (Source.id is a UUID; scrapers use string IDs)
  const allSources = await db.source.findMany();
  const scraperIdToSource = new Map<string, { id: string; name: string }>();
  for (const source of allSources) {
    const lowerName = source.name.toLowerCase();
    if (lowerName.includes("codeforces")) scraperIdToSource.set("codeforces", { id: source.id, name: source.name });
    else if (lowerName.includes("devpost")) scraperIdToSource.set("devpost", { id: source.id, name: source.name });
    else if (lowerName.includes("github") || lowerName.includes("internship")) scraperIdToSource.set("github_listings", { id: source.id, name: source.name });
  }

  const scraperResults = await runAllScrapers(scrapers);

  let totalFetched = 0;
  let totalNew = 0;
  let totalDuplicates = 0;
  let totalErrors = 0;
  const summary: Array<{
    sourceId: string;
    sourceName: string;
    fetched: number;
    inserted: number;
    duplicates: number;
    errors: string[];
  }> = [];

  for (const result of scraperResults) {
    const mapped = scraperIdToSource.get(result.scraperId);
    const sourceId = mapped?.id || result.scraperId;
    const sourceName = mapped?.name || result.scraperId;

    if (!result.success) {
      totalErrors++;
      await db.source.update({
        where: { id: sourceId },
        data: {
          lastRunAt: result.timestamp,
          lastStatus: "error",
          lastErrorMessage: result.error,
        },
      });
      summary.push({
        sourceId,
        sourceName,
        fetched: 0,
        inserted: 0,
        duplicates: 0,
        errors: [result.error || "Unknown error"],
      });
      continue;
    }

    // Deduplicate within this batch
    const uniqueOpportunities = deduplicateOpportunities(result.opportunities);
    const batchDuplicates = result.opportunities.length - uniqueOpportunities.length;
    totalDuplicates += batchDuplicates;
    totalFetched += uniqueOpportunities.length;

    // Categorize and store each opportunity
    let inserted = 0;
    const errors: string[] = [];

    for (const raw of uniqueOpportunities) {
      try {
        // Categorize using rule-based classifier (fast, deterministic)
        const categorized = categorizeWithRules(raw);

        // Compute dedupe hash
        const deadline = categorized.deadline;
        const dedupeHash = computeDedupeHash(raw.title, raw.organizer, deadline);

        // Check if already exists in DB
        const existing = await db.opportunity.findUnique({ where: { dedupeHash } });
        if (existing) {
          totalDuplicates++;
          continue;
        }

        // Insert new opportunity
        await db.opportunity.create({
          data: {
            title: raw.title,
            description: raw.description,
            type: categorized.type,
            tags: JSON.stringify(categorized.tags),
            organizer: raw.organizer,
            mode: categorized.mode,
            location: categorized.location,
            eligibility: categorized.eligibility,
            cost: categorized.cost,
            prizeOrStipend: categorized.prizeOrStipend,
            deadline: categorized.deadline,
            startDate: categorized.startDate,
            endDate: categorized.endDate,
            url: raw.url,
            sourceId: sourceId, // Use the mapped Source UUID
            status: "pending", // Auto-ingested items go to review queue
            dedupeHash,
            viewsCount: 0,
            savesCount: 0,
          },
        });
        inserted++;
      } catch (e) {
        const errorMsg = e instanceof Error ? e.message : String(e);
        errors.push(`Failed to process "${raw.title}": ${errorMsg}`);
        console.error("[Ingestion] Error processing opportunity:", errorMsg);
      }
    }

    totalNew += inserted;

    // Update source status
    await db.source.update({
      where: { id: sourceId },
      data: {
        lastRunAt: result.timestamp,
        lastStatus: errors.length > 0 ? "partial" : "success",
        lastErrorMessage: errors.length > 0 ? errors.join("; ") : null,
      },
    });

    summary.push({
      sourceId,
      sourceName,
      fetched: uniqueOpportunities.length,
      inserted,
      duplicates: batchDuplicates,
      errors,
    });

    console.log(`[Ingestion] ${sourceName}: ${inserted} new, ${batchDuplicates} duplicates`);
  }

  console.log(`[Ingestion] Pipeline complete. New: ${totalNew}, Duplicates: ${totalDuplicates}, Errors: ${totalErrors}`);

  return {
    totalFetched,
    totalNew,
    totalDuplicates,
    totalErrors,
    results: summary,
  };
}

/**
 * Manual trigger for ingestion (called from API or cron)
 */
export async function triggerIngestion(): Promise<{
  success: boolean;
  message: string;
  stats?: Awaited<ReturnType<typeof runIngestionPipeline>>;
}> {
  try {
    const stats = await runIngestionPipeline();
    return {
      success: true,
      message: `Ingestion complete: ${stats.totalNew} new opportunities added`,
      stats,
    };
  } catch (error) {
    console.error("[Ingestion] Pipeline failed:", error);
    return {
      success: false,
      message: `Ingestion failed: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

/**
 * Get ingestion status for admin panel
 */
export async function getIngestionStatus() {
  const sources = await db.source.findMany({
    orderBy: { lastRunAt: "desc" },
  });

  const recentOpportunities = await db.opportunity.findMany({
    where: { status: "pending" },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { source: true },
  });

  return {
    sources,
    pendingCount: recentOpportunities.length,
    recentPending: recentOpportunities,
  };
}

/**
 * Approve a pending opportunity (admin action)
 */
export async function approveOpportunity(opportunityId: string, adminId: string) {
  const opportunity = await db.opportunity.update({
    where: { id: opportunityId },
    data: { status: "approved" },
  });

  // Log admin action
  console.log(`[Admin] ${adminId} approved opportunity ${opportunityId}: ${opportunity.title}`);

  return opportunity;
}

/**
 * Reject a pending opportunity (admin action)
 */
export async function rejectOpportunity(opportunityId: string, adminId: string, reason?: string) {
  const opportunity = await db.opportunity.update({
    where: { id: opportunityId },
    data: { status: "rejected" },
  });

  console.log(`[Admin] ${adminId} rejected opportunity ${opportunityId}: ${opportunity.title} (${reason})`);

  return opportunity;
}

/**
 * Create opportunity manually (admin/club posting)
 */
export async function createOpportunityManually(data: {
  title: string;
  description: string;
  type: string;
  tags: string[];
  organizer: string;
  mode: string;
  location?: string;
  eligibility?: string;
  cost?: string;
  prizeOrStipend?: string;
  deadline?: Date | string;
  startDate?: Date | string;
  endDate?: Date | string;
  url: string;
  adminId: string;
}) {
  const raw: RawOpportunity = {
    title: data.title,
    description: data.description,
    organizer: data.organizer,
    url: data.url,
    sourceId: "manual",
    rawDeadline: data.deadline,
    rawStartDate: data.startDate,
    rawEndDate: data.endDate,
  };

  const categorized = categorizeWithRules(raw);
  const deadline = categorized.deadline;
  const dedupeHash = computeDedupeHash(data.title, data.organizer, deadline);

  // Check for duplicate
  const existing = await db.opportunity.findUnique({ where: { dedupeHash } });
  if (existing) {
    throw new Error("Duplicate opportunity detected");
  }

  const opportunity = await db.opportunity.create({
    data: {
      title: data.title,
      description: data.description,
      type: data.type,
      tags: JSON.stringify(data.tags),
      organizer: data.organizer,
      mode: data.mode,
      location: data.location,
      eligibility: data.eligibility,
      cost: data.cost || "free",
      prizeOrStipend: data.prizeOrStipend,
      deadline: data.deadline ? new Date(data.deadline) : categorized.deadline,
      startDate: data.startDate ? new Date(data.startDate) : categorized.startDate,
      endDate: data.endDate ? new Date(data.endDate) : categorized.endDate,
      url: data.url,
      sourceId: "manual",
      status: "approved",
      dedupeHash,
      viewsCount: 0,
      savesCount: 0,
    },
  });

  console.log(`[Admin] ${data.adminId} created opportunity: ${opportunity.title}`);

  return opportunity;
}

/**
 * Bulk import from CSV
 */
export async function bulkImportFromCSV(csvContent: string, adminId: string): Promise<{
  success: number;
  failed: number;
  errors: string[];
}> {
  const lines = csvContent.trim().split("\n");
  if (lines.length < 2) return { success: 0, failed: 0, errors: ["CSV must have header and at least one row"] };

  const headers = lines[0].split(",").map(h => h.trim().toLowerCase());
  const requiredHeaders = ["title", "description", "type", "tags", "organizer", "mode", "url"];
  const missing = requiredHeaders.filter(h => !headers.includes(h));
  if (missing.length > 0) {
    return { success: 0, failed: 0, errors: [`Missing required columns: ${missing.join(", ")}`] };
  }

  let success = 0;
  let failed = 0;
  const errors: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(",").map(v => v.trim());
    if (values.length < headers.length) {
      failed++;
      errors.push(`Row ${i + 1}: Insufficient columns`);
      continue;
    }

    const row: Record<string, string> = {};
    headers.forEach((h, idx) => { row[h] = values[idx]; });

    try {
      await createOpportunityManually({
        title: row.title,
        description: row.description,
        type: row.type,
        tags: row.tags.split("|").map(t => t.trim()),
        organizer: row.organizer,
        mode: row.mode,
        location: row.location || undefined,
        eligibility: row.eligibility || undefined,
        cost: row.cost || "free",
        prizeOrStipend: row.prizeorstipend || row.prize_or_stipend || undefined,
        deadline: row.deadline ? new Date(row.deadline) : undefined,
        startDate: row.startdate ? new Date(row.startdate) : undefined,
        endDate: row.enddate ? new Date(row.enddate) : undefined,
        url: row.url,
        adminId,
      });
      success++;
    } catch (e) {
      failed++;
      errors.push(`Row ${i + 1} (${row.title}): ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  return { success, failed, errors };
}