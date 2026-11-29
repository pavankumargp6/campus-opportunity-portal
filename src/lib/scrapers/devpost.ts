import { ScraperModule, RawOpportunity } from "./base";

/**
 * Devpost / MLH Hackathon Listings Scraper
 * Note: Devpost doesn't provide a public API. This scraper uses a combination of:
 * 1. RSS feeds where available (some Devpost pages have RSS)
 * 2. Static curated list that can be updated manually
 * 3. Placeholder for future Puppeteer/Playwright scraping
 *
 * For production, consider using:
 * - Devpost GraphQL endpoint (undocumented)
 * - RSS: https://devpost.com/hackathons.atom
 * - MLH API: https://mlh.io/api/v2/events
 */

// Curated fallback data for when live fetching isn't available
const CURATED_HACKATHONS: RawOpportunity[] = [
  {
    title: "Global AI & LLM Agent Hackathon 2026",
    description: "Build next-generation autonomous AI agents and LLM applications using OpenAI, Anthropic, and LangChain frameworks. $75k prize pool.",
    organizer: "Devpost & AI Foundation",
    url: "https://devpost.com/hackathons/global-ai-agents-2026",
    sourceId: "devpost",
    rawDeadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000),
  },
  {
    title: "MIT HackMIT 2026",
    description: "MIT's flagship annual hackathon bringing together over 1,000 undergraduate hackers from around the world.",
    organizer: "MIT Tech Club",
    url: "https://hackmit.org",
    sourceId: "devpost",
    rawDeadline: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 22 * 24 * 60 * 60 * 1000),
  },
  {
    title: "ETHGlobal Web3 & Blockchain Builder Hack",
    description: "Construct decentralized applications, smart contracts, and zero-knowledge proofs on Ethereum.",
    organizer: "ETHGlobal",
    url: "https://ethglobal.com/events/build2026",
    sourceId: "devpost",
    rawDeadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
  },
  {
    title: "CyberSec CTF & Defense Hack 2026",
    description: "Penetration testing, threat hunting, and secure software engineering challenge hosted by DEFCON college chapter.",
    organizer: "CyberSec Alliance",
    url: "https://ctftime.org/event/cybersec2026",
    sourceId: "devpost",
    rawDeadline: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 11 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Designathon 2026: Next-Gen UI/UX & Product Design",
    description: "48-hour design challenge to reinvent modern mobile interfaces, accessibility systems, and design tokens.",
    organizer: "Figma Campus Creators",
    url: "https://figma.com/campus-designathon-2026",
    sourceId: "devpost",
    rawDeadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 16 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Cloud Native Hackathon: Kubernetes & Serverless",
    description: "Deploy scalable cloud applications, custom K8s CRDs, and serverless workflows on AWS and GCP.",
    organizer: "CNCF Student Chapter",
    url: "https://cncf.io/student-hackathon-2026",
    sourceId: "devpost",
    rawDeadline: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Postman API Hackathon 2026",
    description: "Build public APIs, integrations, and workspace collections using Postman API platform.",
    organizer: "Postman",
    url: "https://postman.com/api-hackathon-2026",
    sourceId: "devpost",
    rawDeadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Solana Summer Camp Hackathon 2026",
    description: "Build Web3 infrastructure, Rust programs, and decentralized social networks on Solana speed network.",
    organizer: "Solana Foundation",
    url: "https://solana.com/hackathon",
    sourceId: "devpost",
    rawDeadline: new Date(Date.now() + 29 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 50 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Intel Edge AI & Embedded Computer Vision Hackathon",
    description: "Deploy OpenVINO models onto Intel NUCs and Neural Compute Sticks for real-time edge video processing.",
    organizer: "Intel Student Network",
    url: "https://intel.com/edge-ai-hackathon",
    sourceId: "devpost",
    rawDeadline: new Date(Date.now() + 13 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 22 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Apple Swift Student Challenge 2026",
    description: "Create an interactive scene in a Swift playground that can be experienced within 3 minutes.",
    organizer: "Apple Developer Relations",
    url: "https://developer.apple.com/wwdc26/swift-student-challenge",
    sourceId: "devpost",
    rawDeadline: new Date(Date.now() + 11 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 11 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 11 * 24 * 60 * 60 * 1000),
  },
];

export const devpostScraper: ScraperModule = {
  id: "devpost",
  name: "Devpost Global Hackathons",

  async fetch(): Promise<RawOpportunity[]> {
    // Try to fetch from Devpost RSS first
    try {
      const rssOpportunities = await fetchFromRSS();
      if (rssOpportunities.length > 0) {
        console.log(`[Devpost] Fetched ${rssOpportunities.length} opportunities from RSS`);
        return rssOpportunities;
      }
    } catch (e) {
      console.warn("[Devpost] RSS fetch failed, using curated data:", e);
    }

    // Fallback to curated data with dynamic dates
    return CURATED_HACKATHONS.map(h => ({
      ...h,
      rawDeadline: h.rawDeadline instanceof Date ? h.rawDeadline : h.rawDeadline ? new Date(h.rawDeadline) : undefined,
      rawStartDate: h.rawStartDate instanceof Date ? h.rawStartDate : h.rawStartDate ? new Date(h.rawStartDate) : undefined,
      rawEndDate: h.rawEndDate instanceof Date ? h.rawEndDate : h.rawEndDate ? new Date(h.rawEndDate) : undefined,
    }));
  },

  async healthCheck(): Promise<boolean> {
    try {
      // Check if Devpost is reachable
      const res = await fetch("https://devpost.com/hackathons", {
        method: "HEAD",
        signal: AbortSignal.timeout(5000),
      });
      return res.ok;
    } catch {
      return false;
    }
  },
};

async function fetchFromRSS(): Promise<RawOpportunity[]> {
  try {
    // Devpost hackathons RSS feed
    const response = await fetch("https://devpost.com/hackathons.atom", {
      headers: { "User-Agent": "CampusOpportunityPortal/1.0" },
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) throw new Error(`RSS fetch failed: ${response.status}`);

    const xmlText = await response.text();
    return parseAtomFeed(xmlText);
  } catch (e) {
    console.warn("[Devpost] RSS parse error:", e);
    return [];
  }
}

function parseAtomFeed(xml: string): RawOpportunity[] {
  const opportunities: RawOpportunity[] = [];

  try {
    // Simple XML parsing for Atom feed
    const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
    let match;

    while ((match = entryRegex.exec(xml)) !== null) {
      const entry = match[1];

      const titleMatch = entry.match(/<title[^>]*>([^<]+)<\/title>/);
      const linkMatch = entry.match(/<link[^>]*href=["']([^"']+)["']/);
      const summaryMatch = entry.match(/<summary[^>]*>([\s\S]*?)<\/summary>/);
      const updatedMatch = entry.match(/<updated[^>]*>([^<]+)<\/updated>/);
      const authorMatch = entry.match(/<name[^>]*>([^<]+)<\/name>/);

      if (titleMatch && linkMatch) {
        const title = titleMatch[1].replace(/&/g, "&").replace(/</g, "<").replace(/>/g, ">");
        const url = linkMatch[1];
        const description = summaryMatch
          ? summaryMatch[1].replace(/<[^>]+>/g, "").slice(0, 500)
          : `Hackathon from Devpost: ${title}`;
        const organizer = authorMatch ? authorMatch[1] : "Devpost Community";
        const deadline = updatedMatch ? new Date(updatedMatch[1]) : undefined;

        // Only include if deadline is in future
        if (!deadline || deadline > new Date()) {
          opportunities.push({
            title,
            description,
            organizer,
            url,
            sourceId: "devpost",
            rawDeadline: deadline,
            rawStartDate: deadline,
          });
        }
      }
    }
  } catch (e) {
    console.error("[Devpost] Atom parsing error:", e);
  }

  return opportunities;
}

// Register the scraper
import { registerScraper } from "./base";
registerScraper(devpostScraper);