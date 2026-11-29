import { z } from "zod";

/**
 * Two-Layer Opportunity Categorizer
 * Layer 1: Rule/Keyword-based deterministic classifier (fast, offline)
 * Layer 2: Optional LLM-based extractor (feature-flagged, behind ENABLE_LLM_CLASSIFIER)
 */

// Strict output schema for categorized opportunity
export const CategorizedOpportunitySchema = z.object({
  type: z.enum([
    "Hackathon",
    "Coding Contest",
    "Internship",
    "Workshop",
    "Scholarship",
    "Technical Event/Conference",
  ]),
  tags: z.array(
    z.enum([
      "AI/ML",
      "Web Dev",
      "App Dev",
      "Cybersecurity",
      "Data Science",
      "Cloud/DevOps",
      "Blockchain",
      "IoT/Robotics",
      "Competitive Programming",
      "Design/UI-UX",
      "Open Source",
      "General",
    ])
  ),
  mode: z.enum(["online", "offline", "hybrid"]),
  location: z.string().nullable(),
  eligibility: z.string().nullable(),
  cost: z.enum(["free", "paid"]),
  prizeOrStipend: z.string().nullable(),
  deadline: z.date().nullable(),
  startDate: z.date().nullable(),
  endDate: z.date().nullable(),
  confidence: z.number().min(0).max(1),
  extractedBy: z.enum(["rules", "llm"]),
});

export type CategorizedOpportunity = z.infer<typeof CategorizedOpportunitySchema>;

// Input for categorizer
export interface RawOpportunity {
  title: string;
  description: string;
  organizer: string;
  url: string;
  sourceId?: string;
  rawDeadline?: string | Date;
  rawStartDate?: string | Date;
  rawEndDate?: string | Date;
}

// Keyword maps for rule-based classification
const TYPE_KEYWORDS: Record<string, string[]> = {
  "Hackathon": ["hackathon", "hack-a-thon", "buildathon", "codefest", "makerthon", "devfest", "hack fest", "hack week"],
  "Coding Contest": ["coding contest", "programming contest", "algorithmic", "competitive programming", "codeforces", "leetcode", "codechef", "atcoder", "icpc", "hacker cup", "code jam", "round", "division", "contest", "biweekly"],
  "Internship": ["internship", "intern", "summer intern", "co-op", "coop", "fellowship", "apprenticeship", "trainee", "summer program"],
  "Workshop": ["workshop", "bootcamp", "masterclass", "hands-on", "hands on", "training", "intensive", "deep dive", "tutorial session"],
  "Scholarship": ["scholarship", "grant", "fellowship award", "travel grant", "financial aid", "bursary", "award", "tuition assistance"],
  "Technical Event/Conference": ["conference", "summit", "symposium", "meetup", "tech talk", "keynote", "fireside chat", "panel discussion", "convention", "expo", "student summit"],
};

const TAG_KEYWORDS: Record<string, string[]> = {
  "AI/ML": ["ai", "ml", "artificial intelligence", "machine learning", "deep learning", "llm", "large language model", "generative ai", "genai", "neural", "transformer", "pytorch", "tensorflow", "hugging face", "openai", "anthropic", "fine-tuning", "rag", "llama", "computer vision", "nlp", "natural language"],
  "Web Dev": ["web", "frontend", "backend", "fullstack", "full-stack", "react", "next.js", "nextjs", "vue", "angular", "svelte", "typescript", "javascript", "node.js", "nodejs", "express", "nestjs", "api", "rest", "graphql", "server components", "vercel", "netlify"],
  "App Dev": ["mobile", "android", "ios", "flutter", "react native", "swift", "kotlin", "xamarin", "mobile app", "cross-platform", "expo", "app store", "play store"],
  "Cybersecurity": ["cybersecurity", "security", "hacking", "penetration testing", "pentest", "vulnerability", "ctf", "capture the flag", "owasp", "burp suite", "sql injection", "xss", "red team", "blue team", "auditing", "smart contract audit", "reentrancy"],
  "Data Science": ["data science", "analytics", "pandas", "numpy", "visualization", "tableau", "power bi", "statistics", "kaggle", "tabular", "prediction", "regression", "classification"],
  "Cloud/DevOps": ["cloud", "devops", "kubernetes", "k8s", "docker", "container", "terraform", "ansible", "ci/cd", "cicd", "github actions", "gitlab ci", "aws", "gcp", "azure", "serverless", "lambda", "infrastructure as code", "iac", "openshift", "helm"],
  "Blockchain": ["blockchain", "web3", "crypto", "ethereum", "solidity", "smart contract", "defi", "nft", "solana", "algorand", "polygon", "layer 2", "zero knowledge", "zk", "consensus", "validator"],
  "IoT/Robotics": ["iot", "internet of things", "robotics", "ros", "ros2", "arduino", "raspberry pi", "embedded", "microcontroller", "drone", "autonomous", "gazebo", "simulation", "edge computing", "sensor"],
  "Competitive Programming": ["competitive programming", "algorithms", "data structures", "dynamic programming", "graph theory", "number theory", "codeforces", "atcoder", "codechef", "leetcode", "icpc", "rating"],
  "Design/UI-UX": ["design", "ui", "ux", "user interface", "user experience", "figma", "wireframe", "prototype", "accessibility", "wcag", "usability", "interaction design", "visual design", "design system"],
  "Open Source": ["open source", "oss", "github", "pull request", "contribution", "maintainer", "linux", "kernel", "apache", "mozilla", "gsoc", "google summer of code", "mlh fellowship"],
  "General": ["tech", "technology", "innovation", "student", "campus", "university", "career"],
};

const MODE_KEYWORDS: Record<string, string[]> = {
  online: ["online", "virtual", "remote", "zoom", "google meet", "teams", "discord", "stream", "livestream", "worldwide", "global"],
  offline: ["offline", "onsite", "in-person", "in person", "physical", "venue", "campus", "auditorium", "lab", "city", "venue"],
  hybrid: ["hybrid", "both", "online and offline", "online & offline"],
};

const COST_KEYWORDS: Record<string, string[]> = {
  free: ["free", "no cost", "complimentary", "gratis", "0$", "$0", "no fee"],
  paid: ["paid", "fee", "cost", "$", "rs.", "inr", "usd", "eur", "registration fee", "tuition", "price"],
};

const PRIZE_PATTERNS = [
  /\$[\d,]+(?:\.\d+)?/g,
  /₹[\d,]+(?:\.\d+)?/g,
  /€[\d,]+(?:\.\d+)?/g,
  /£[\d,]+(?:\.\d+)?/g,
  /\d+\s*(?:k|K)\s*(?:usd|dollars?|rupees?)/gi,
  /prize\s*(?:pool|money|cash|award)/gi,
  /stipend/gi,
  /salary/gi,
  /compensation/gi,
  /credits/gi,
  /voucher/gi,
  /grant/gi,
  /scholarship/gi,
];

function normalizeText(text: string): string {
  return text.toLowerCase().replace(/[^\w\s/-]/g, " ").replace(/\s+/g, " ").trim();
}

function matchKeywords(text: string, keywords: string[]): number {
  const normalized = normalizeText(text);
  let matches = 0;
  for (const kw of keywords) {
    if (normalized.includes(normalizeText(kw))) matches++;
  }
  return matches;
}

function detectType(text: string): { type: string; confidence: number } {
  let bestType = "Technical Event/Conference";
  let bestScore = 0;
  for (const [type, keywords] of Object.entries(TYPE_KEYWORDS)) {
    const score = matchKeywords(text, keywords);
    if (score > bestScore) {
      bestScore = score;
      bestType = type;
    }
  }
  return { type: bestType, confidence: Math.min(0.9, 0.3 + bestScore * 0.15) };
}

function detectTags(text: string): string[] {
  const found: string[] = [];
  for (const [tag, keywords] of Object.entries(TAG_KEYWORDS)) {
    if (matchKeywords(text, keywords) > 0) {
      found.push(tag);
    }
  }
  if (found.length === 0) found.push("General");
  return found;
}

function detectMode(text: string): string {
  let bestMode = "online";
  let bestScore = 0;
  for (const [mode, keywords] of Object.entries(MODE_KEYWORDS)) {
    const score = matchKeywords(text, keywords);
    if (score > bestScore) {
      bestScore = score;
      bestMode = mode;
    }
  }
  return bestMode;
}

function detectCost(text: string): string {
  let freeScore = matchKeywords(text, COST_KEYWORDS.free);
  let paidScore = matchKeywords(text, COST_KEYWORDS.paid);
  if (paidScore > freeScore) return "paid";
  return "free";
}

function extractPrize(text: string): string | null {
  // Extract source patterns from RegExp objects and combine into a single regex
  const combinedPattern = PRIZE_PATTERNS.map(r => r.source).join("|");
  const combinedRegex = new RegExp(combinedPattern, "gi");
  const matches = text.match(combinedRegex);
  if (matches && matches.length > 0) {
    return matches.slice(0, 3).join(", ");
  }
  return null;
}

function parseDateSafe(value: string | Date | undefined): Date | null {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return isNaN(d.getTime()) ? null : d;
}

/**
 * Layer 1: Rule-based deterministic classifier
 * Fast, works offline, high precision for clear signals
 */
export function categorizeWithRules(raw: RawOpportunity): CategorizedOpportunity {
  const combinedText = `${raw.title} ${raw.description} ${raw.organizer}`;

  const { type, confidence: typeConfidence } = detectType(combinedText);
  const tags = detectTags(combinedText);
  const mode = detectMode(combinedText);
  const cost = detectCost(combinedText);
  const prizeOrStipend = extractPrize(combinedText);
  const location = extractLocation(raw.description, raw.url);
  const eligibility = extractEligibility(raw.description);
  const deadline = parseDateSafe(raw.rawDeadline);
  const startDate = parseDateSafe(raw.rawStartDate);
  const endDate = parseDateSafe(raw.rawEndDate);

  const overallConfidence = Math.min(0.95, typeConfidence + (tags.length > 2 ? 0.1 : 0));

  return {
    type: type as CategorizedOpportunity["type"],
    tags: tags as CategorizedOpportunity["tags"],
    mode: mode as CategorizedOpportunity["mode"],
    location,
    eligibility,
    cost: cost as "free" | "paid",
    prizeOrStipend,
    deadline,
    startDate,
    endDate,
    confidence: overallConfidence,
    extractedBy: "rules",
  };
}

function extractLocation(text: string, url: string): string | null {
  const locationPatterns = [
    /\b(in|at|location:|venue:)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,3})/gi,
    /\b(remote|online|global|worldwide|virtual)\b/gi,
  ];
  for (const pattern of locationPatterns) {
    const matches = text.match(pattern);
    if (matches) return matches[0].replace(/^(in|at|location:|venue:)\s+/i, "").trim();
  }
  try {
    const hostname = new URL(url).hostname;
    if (hostname.includes("india") || hostname.includes(".in")) return "India";
    if (hostname.includes("usa") || hostname.includes(".us")) return "USA";
  } catch {}
  return null;
}

function extractEligibility(text: string): string | null {
  const eligPatterns = [
    /eligib(?:le|ility)[:\s]+([^.]{10,200})/gi,
    /(?:open to|for|students?|year)[:\s]+([^.]{10,200})/gi,
    /(?:undergraduate|graduate|phd|master|bachelor|b\.?tech|m\.?tech|b\.?e\.?|m\.?e\.?)[^.]{0,100}/gi,
  ];
  for (const pattern of eligPatterns) {
    const match = text.match(pattern);
    if (match) return match[0].slice(0, 200).trim();
  }
  return null;
}

/**
 * Layer 2: LLM-based extraction (optional, feature-flagged)
 * Falls back to rules if unavailable or fails
 */
let llmClient: ((prompt: string) => Promise<string>) | null = null;

export function setLLMClient(client: (prompt: string) => Promise<string>) {
  llmClient = client;
}

const LLM_SYSTEM_PROMPT = `
You are an expert opportunity classifier for a campus event platform.
Given raw event data, extract structured fields as JSON matching this Zod schema:
{
  type: "Hackathon" | "Coding Contest" | "Internship" | "Workshop" | "Scholarship" | "Technical Event/Conference",
  tags: ("AI/ML" | "Web Dev" | "App Dev" | "Cybersecurity" | "Data Science" | "Cloud/DevOps" | "Blockchain" | "IoT/Robotics" | "Competitive Programming" | "Design/UI-UX" | "Open Source" | "General")[],
  mode: "online" | "offline" | "hybrid",
  location: string | null,
  eligibility: string | null,
  cost: "free" | "paid",
  prizeOrStipend: string | null,
  deadline: string | null, // ISO date
  startDate: string | null,
  endDate: string | null,
  confidence: number // 0-1
}

Return ONLY valid JSON. No markdown, no explanation.
`;

async function categorizeWithLLM(raw: RawOpportunity): Promise<CategorizedOpportunity> {
  if (!llmClient) throw new Error("LLM client not configured");

  const prompt = `
Title: ${raw.title}
Description: ${raw.description}
Organizer: ${raw.organizer}
URL: ${raw.url}
Raw Deadline: ${raw.rawDeadline || "unknown"}
Raw Start: ${raw.rawStartDate || "unknown"}
Raw End: ${raw.rawEndDate || "unknown"}
`;

  const response = await llmClient(`${LLM_SYSTEM_PROMPT}\n\n${prompt}`);
  const parsed = JSON.parse(response);

  // Validate with Zod
  const result = CategorizedOpportunitySchema.parse({
    ...parsed,
    deadline: parsed.deadline ? new Date(parsed.deadline) : null,
    startDate: parsed.startDate ? new Date(parsed.startDate) : null,
    endDate: parsed.endDate ? new Date(parsed.endDate) : null,
    extractedBy: "llm",
  });

  return result;
}

/**
 * Main categorization function: tries LLM first if enabled, falls back to rules
 */
export async function categorizeOpportunity(raw: RawOpportunity): Promise<CategorizedOpportunity> {
  const enableLLM = process.env.ENABLE_LLM_CLASSIFIER === "true" && llmClient;

  if (enableLLM) {
    try {
      return await categorizeWithLLM(raw);
    } catch (e) {
      console.warn("[Categorizer] LLM failed, falling back to rules:", e);
    }
  }

  return categorizeWithRules(raw);
}

/**
 * Batch categorization for ingestion pipeline
 */
export async function categorizeBatch(rawList: RawOpportunity[]): Promise<CategorizedOpportunity[]> {
  return Promise.all(rawList.map(categorizeOpportunity));
}

/**
 * Compute deduplication hash for an opportunity
 */
export function computeDedupeHash(title: string, organizer: string, deadline: Date | null): string {
  const normTitle = normalizeText(title);
  const normOrg = normalizeText(organizer);
  const deadlineStr = deadline ? deadline.toISOString().split("T")[0] : "nodeadline";
  const raw = `${normTitle}|${normOrg}|${deadlineStr}`;
  // Simple hash for demo; in production use crypto.createHash('sha256')
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = ((hash << 5) - hash) + raw.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}