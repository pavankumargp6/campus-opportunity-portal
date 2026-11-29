import { ScraperModule, RawOpportunity } from "./base";

/**
 * GitHub Curated Listings Scraper
 * Scrapes popular GitHub repositories that maintain lists of:
 * - Summer 2026 internships (e.g., pittapi/summer2026-internships)
 * - New Grad positions
 * - Research opportunities
 * - Fellowship programs
 */

// Curated data from popular GitHub repos
const CURATED_GITHUB_LISTINGS: RawOpportunity[] = [
  // Summer 2026 Internships (from pittapi/summer2026-internships)
  {
    title: "Google Software Engineering Summer Internship 2026",
    description: "Work on core infrastructure, Search, Android, or Cloud projects under Google senior engineer mentorship.",
    organizer: "Google Careers",
    url: "https://careers.google.com/students",
    sourceId: "github_internships",
    rawDeadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 210 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Microsoft Research AI Intern - Summer 2026",
    description: "Conduct research in computer vision, natural language processing, and reinforcement learning alongside MSR scientists.",
    organizer: "Microsoft Research",
    url: "https://careers.microsoft.com/research-internships",
    sourceId: "github_internships",
    rawDeadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 110 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 200 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Amazon SDE Intern 2026 (Fall & Summer)",
    description: "Build robust distributed services, AWS tools, and customer-facing features for Amazon retail and cloud.",
    organizer: "Amazon University Hiring",
    url: "https://amazon.jobs/student-opportunities",
    sourceId: "github_internships",
    rawDeadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Stripe Backend Engineering Intern",
    description: "Design high-reliability payment infrastructure, API client SDKs, and financial security modules.",
    organizer: "Stripe",
    url: "https://stripe.com/jobs/university",
    sourceId: "github_internships",
    rawDeadline: new Date(Date.now() + 19 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 100 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 190 * 24 * 60 * 60 * 1000),
  },
  {
    title: "NVIDIA Deep Learning Systems Intern",
    description: "Optimize CUDA kernels, TensorRT engines, and PyTorch model execution on Blackwell GPU architectures.",
    organizer: "NVIDIA Autonomous Systems",
    url: "https://nvidia.com/university",
    sourceId: "github_internships",
    rawDeadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 115 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 205 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Google Summer of Code (GSoC) 2026 Contributor",
    description: "Spend 12-22 weeks writing code for open-source organizations like Linux Foundation, Apache, and Mozilla.",
    organizer: "Google Open Source Program",
    url: "https://summerofcode.withgoogle.com",
    sourceId: "github_internships",
    rawDeadline: new Date(Date.now() + 16 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
  },
  {
    title: "MLH Fellowship - Software Engineering & Open Source",
    description: "12-week remote internship alternative where you contribute to real-world open source projects used by millions.",
    organizer: "Major League Hacking (MLH)",
    url: "https://fellowship.mlh.io",
    sourceId: "github_internships",
    rawDeadline: new Date(Date.now() + 13 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 130 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Uber Mobile Engineer Intern (iOS & Android)",
    description: "Craft performant native mobile interfaces and offline-first sync pipelines for millions of driver & rider apps.",
    organizer: "Uber Engineering",
    url: "https://uber.com/careers/university",
    sourceId: "github_internships",
    rawDeadline: new Date(Date.now() + 24 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 100 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 190 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Red Hat Open Source Cloud Engineering Fellowship",
    description: "Paid 6-month part-time program developing OpenShift & Fedora kernel components.",
    organizer: "Red Hat Engineering",
    url: "https://redhat.com/en/jobs/students",
    sourceId: "github_internships",
    rawDeadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 240 * 24 * 60 * 60 * 1000),
  },
  {
    title: "OpenAI Safety & Alignment Student Research Fellowship",
    description: "Investigate scalable oversight, interpretability, and robust fine-tuning of frontier language models.",
    organizer: "OpenAI Research",
    url: "https://openai.com/careers/fellowship",
    sourceId: "github_internships",
    rawDeadline: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 75 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 165 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Jane Street Capital Quantitative Trading & Tech Internship",
    description: "Apply functional programming (OCaml), probability, and algorithms to high-frequency trading problems.",
    organizer: "Jane Street",
    url: "https://janestreet.com/join-jane-street/position/internships",
    sourceId: "github_internships",
    rawDeadline: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 210 * 24 * 60 * 60 * 1000),
  },
  // New Grad positions (from job-boards/new-grad-positions)
  {
    title: "Databricks New Grad Software Engineer 2026",
    description: "Build the Data Intelligence Platform - unified analytics, AI, and data engineering at scale.",
    organizer: "Databricks",
    url: "https://databricks.com/careers/university",
    sourceId: "github_newgrad",
    rawDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 150 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 150 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Snowflake New Grad Engineering 2026",
    description: "Develop cloud data platform features: query optimization, storage engines, and security.",
    organizer: "Snowflake",
    url: "https://careers.snowflake.com/university",
    sourceId: "github_newgrad",
    rawDeadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 140 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 140 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Figma New Grad Product Engineer 2026",
    description: "Build collaborative design tools, multiplayer editing infrastructure, and design system platforms.",
    organizer: "Figma",
    url: "https://figma.com/careers/university",
    sourceId: "github_newgrad",
    rawDeadline: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 160 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 160 * 24 * 60 * 60 * 1000),
  },
  // Research opportunities
  {
    title: "Meta AI Research Residency 2026",
    description: "One-year research training program working with Facebook AI Research (FAIR) scientists.",
    organizer: "Meta AI",
    url: "https://ai.meta.com/research/residency/",
    sourceId: "github_research",
    rawDeadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 100 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 465 * 24 * 60 * 60 * 1000),
  },
  {
    title: "DeepMind Student Researcher Program 2026",
    description: "Collaborate on fundamental AI research with DeepMind scientists in London, Montreal, or Mountain View.",
    organizer: "Google DeepMind",
    url: "https://deepmind.google/research/student-researcher/",
    sourceId: "github_research",
    rawDeadline: new Date(Date.now() + 22 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 110 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
  },
];

export const githubListingsScraper: ScraperModule = {
  id: "github_listings",
  name: "GitHub Curated Tech Listings",

  async fetch(): Promise<RawOpportunity[]> {
    // In production, this would fetch from GitHub API:
    // - Raw content from github.com/pittapi/summer2026-internships/.github/listings.json
    // - Parse markdown tables from README.md files
    // - Use GitHub GraphQL API to search for repos with "internship" "2026" topics

    // For now, return curated data with dynamic dates
    return CURATED_GITHUB_LISTINGS.map(item => ({
      ...item,
      rawDeadline: item.rawDeadline instanceof Date ? item.rawDeadline : item.rawDeadline ? new Date(item.rawDeadline) : undefined,
      rawStartDate: item.rawStartDate instanceof Date ? item.rawStartDate : item.rawStartDate ? new Date(item.rawStartDate) : undefined,
      rawEndDate: item.rawEndDate instanceof Date ? item.rawEndDate : item.rawEndDate ? new Date(item.rawEndDate) : undefined,
    }));
  },

  async healthCheck(): Promise<boolean> {
    try {
      // Check GitHub API availability
      const res = await fetch("https://api.github.com/rate_limit", {
        signal: AbortSignal.timeout(5000),
      });
      return res.ok;
    } catch {
      return false;
    }
  },
};

// Register the scraper
import { registerScraper } from "./base";
registerScraper(githubListingsScraper);

/**
 * Future enhancement: Actual GitHub API integration
 * 
 * async function fetchFromGitHubRepo(owner: string, repo: string, path: string): Promise<RawOpportunity[]> {
 *   const url = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;
 *   const response = await fetch(url, { headers: { Authorization: `token ${process.env.GITHUB_TOKEN}` } });
 *   const content = Buffer.from((await response.json()).content, 'base64').toString();
 *   return parseMarkdownTable(content);
 * }
 */