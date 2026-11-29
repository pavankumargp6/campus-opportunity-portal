import { ScraperModule, RawOpportunity } from "./base";

/**
 * Codeforces Contest API Scraper
 * Fetches upcoming contests from Codeforces public API
 * API: https://codeforces.com/api/contest.list
 */
export const codeforcesScraper: ScraperModule = {
  id: "codeforces",
  name: "Codeforces Contest API",

  async fetch(): Promise<RawOpportunity[]> {
    const response = await fetch("https://codeforces.com/api/contest.list", {
      headers: { "User-Agent": "CampusOpportunityPortal/1.0" },
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      throw new Error(`Codeforces API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.status !== "OK") {
      throw new Error(`Codeforces API returned status: ${data.status}`);
    }

    const contests = data.result as Array<{
      id: number;
      name: string;
      type: string; // "CF", "IOI", "ICPC"
      phase: string; // "BEFORE", "CODING", "PENDING_SYSTEM_TEST", "SYSTEM_TEST", "FINISHED"
      frozen: boolean;
      durationSeconds: number;
      startTimeSeconds: number;
      relativeTimeSeconds: number;
      preparedBy: string;
      websiteUrl: string;
      description: string;
      difficulty: number;
      kind: string; // "official", "educational", "gym"
      icpcRegion: string;
      country: string;
      city: string;
      season: string;
    }>;

    const now = Date.now() / 1000;
    const opportunities: RawOpportunity[] = [];

    for (const contest of contests) {
      // Only include upcoming contests (phase === "BEFORE")
      if (contest.phase !== "BEFORE") continue;

      // Skip gym contests (practice)
      if (contest.kind === "gym") continue;

      const startDate = new Date(contest.startTimeSeconds * 1000);
      const endDate = new Date(startDate.getTime() + contest.durationSeconds * 1000);

      // Only contests within next 60 days
      if (startDate.getTime() > Date.now() + 60 * 24 * 60 * 60 * 1000) continue;

      opportunities.push({
        title: `Codeforces ${contest.name}`,
        description: contest.description || `Codeforces ${contest.type} contest. Duration: ${formatDuration(contest.durationSeconds)}. ${contest.kind === "educational" ? "Educational round with extended hacking phase." : "Standard competitive programming round."}`,
        organizer: "Codeforces",
        url: `https://codeforces.com/contest/${contest.id}`,
        sourceId: "codeforces",
        rawDeadline: startDate,
        rawStartDate: startDate,
        rawEndDate: endDate,
      });
    }

    return opportunities;
  },

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch("https://codeforces.com/api/contest.list", { signal: AbortSignal.timeout(5000) });
      return res.ok;
    } catch {
      return false;
    }
  },
};

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

// Register the scraper
import { registerScraper } from "./base";
registerScraper(codeforcesScraper);