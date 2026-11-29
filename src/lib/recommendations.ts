import { db } from "./db";

/**
 * Recommendation Scoring Engine
 *
 * Computes a relevance score for each opportunity based on student profile.
 * Score components:
 * 1. Tag Overlap (0-40 pts): Jaccard similarity between user interests and opportunity tags
 * 2. Type Preference (0-20 pts): Match between preferred types and opportunity type
 * 3. Eligibility Match (0-15 pts): Year/branch alignment
 * 4. Deadline Urgency (0-15 pts): Closer deadlines get higher urgency boost
 * 5. Recency (0-10 pts): Newer opportunities slightly favored
 *
 * Total: 0-100 points. Normalized to 0-1 for display.
 */

export interface UserProfile {
  id: string;
  interests: string[];           // e.g. ["AI/ML", "Web Dev"]
  skillLevel: string | null;     // "Beginner", "Intermediate", "Advanced"
  year: string | null;           // "1st Year", "2nd Year", "3rd Year", "4th Year", "Graduate"
  branch: string | null;         // "Computer Science", "Data Science", etc.
  preferredTypes: string[];      // e.g. ["Hackathon", "Internship"]
  preferredModes: string[];      // e.g. ["online", "hybrid"]
  preferredLocations: string[];  // e.g. ["Remote", "Bengaluru"]
}

export interface OpportunityForScoring {
  id: string;
  title: string;
  type: string;
  tags: string[];
  organizer: string;
  mode: string;
  location: string | null;
  eligibility: string | null;
  deadline: Date | null;
  startDate: Date | null;
  createdAt: Date;
}

export interface ScoredOpportunity extends OpportunityForScoring {
  score: number;           // 0-100 raw score
  normalizedScore: number; // 0-1
  reasons: string[];       // Human-readable explanations
}

const TYPE_PRIORITY: Record<string, number> = {
  "Hackathon": 10,
  "Internship": 9,
  "Coding Contest": 8,
  "Workshop": 7,
  "Scholarship": 6,
  "Technical Event/Conference": 5,
};

const MODE_PRIORITY: Record<string, number> = {
  "online": 10,
  "hybrid": 7,
  "offline": 5,
};

const SKILL_LEVEL_ORDER = ["Beginner", "Intermediate", "Advanced"];
const YEAR_ORDER = ["1st Year", "2nd Year", "3rd Year", "4th Year", "Graduate"];

export function jaccardSimilarity(setA: string[], setB: string[]): number {
  if (setA.length === 0 && setB.length === 0) return 1;
  if (setA.length === 0 || setB.length === 0) return 0;
  const intersection = setA.filter(x => setB.includes(x)).length;
  const union = new Set([...setA, ...setB]).size;
  return intersection / union;
}

export function computeTagScore(userInterests: string[], oppTags: string[]): { score: number; reason: string } {
  if (userInterests.length === 0) return { score: 20, reason: "No interests set — showing popular items" };
  const similarity = jaccardSimilarity(userInterests, oppTags);
  const score = Math.round(similarity * 40);
  const matched = userInterests.filter(i => oppTags.includes(i));
  let reason = "";
  if (matched.length > 0) {
    reason = `Matches your interests: ${matched.join(", ")}`;
  } else {
    reason = "Explore new domains";
  }
  return { score, reason };
}

export function computeTypeScore(preferredTypes: string[], oppType: string): { score: number; reason: string } {
  if (preferredTypes.length === 0) return { score: 10, reason: "No type preference set" };
  const matched = preferredTypes.includes(oppType);
  const score = matched ? 20 : 5;
  const reason = matched ? `You prefer ${oppType}s` : `Not in your preferred types (${preferredTypes.join(", ")})`;
  return { score, reason };
}

export function computeEligibilityScore(user: UserProfile, opp: OpportunityForScoring): { score: number; reason: string } {
  if (!opp.eligibility) return { score: 10, reason: "Eligibility not specified" };
  const elig = opp.eligibility.toLowerCase();
  let score = 10;
  const reasons: string[] = [];

  // Year matching
  if (user.year) {
    const yearNum = YEAR_ORDER.indexOf(user.year);
    if (yearNum >= 0) {
      const eligYears = YEAR_ORDER.filter(y => elig.includes(y.toLowerCase()));
      if (eligYears.length === 0) {
        score += 5; // No specific year restriction
        reasons.push("Open to all years");
      } else if (eligYears.includes(user.year)) {
        score += 5;
        reasons.push(`Eligible for ${user.year}`);
      } else {
        score = Math.max(0, score - 5);
        reasons.push(`May not be eligible for ${user.year}`);
      }
    }
  }

  // Branch matching
  if (user.branch) {
    const branchLower = user.branch.toLowerCase();
    if (elig.includes(branchLower) || elig.includes("all") || elig.includes("any")) {
      score += 5;
      reasons.push(`Matches ${user.branch}`);
    }
  }

  // Skill level
  if (user.skillLevel) {
    const skillIdx = SKILL_LEVEL_ORDER.indexOf(user.skillLevel);
    if (skillIdx >= 0) {
      const eligSkills = SKILL_LEVEL_ORDER.filter(s => elig.includes(s.toLowerCase()));
      if (eligSkills.length === 0 || eligSkills.includes(user.skillLevel)) {
        score += 5;
        reasons.push(`Suitable for ${user.skillLevel} level`);
      }
    }
  }

  return { score: Math.min(15, score), reason: reasons.join("; ") || "General eligibility" };
}

export function computeUrgencyScore(deadline: Date | null): { score: number; reason: string } {
  if (!deadline) return { score: 5, reason: "No deadline specified" };
  const now = new Date();
  const diffMs = deadline.getTime() - now.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);

  if (diffDays < 0) return { score: 0, reason: "Deadline passed" };
  if (diffDays <= 1) return { score: 15, reason: "Deadline today!" };
  if (diffDays <= 3) return { score: 14, reason: "Deadline in 3 days" };
  if (diffDays <= 7) return { score: 12, reason: "Deadline this week" };
  if (diffDays <= 14) return { score: 10, reason: "Deadline in 2 weeks" };
  if (diffDays <= 30) return { score: 8, reason: "Deadline this month" };
  return { score: 5, reason: "Plenty of time" };
}

export function computeRecencyScore(createdAt: Date): { score: number; reason: string } {
  const now = new Date();
  const diffDays = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24);
  if (diffDays <= 1) return { score: 10, reason: "Just posted" };
  if (diffDays <= 3) return { score: 8, reason: "Posted this week" };
  if (diffDays <= 7) return { score: 6, reason: "Posted recently" };
  return { score: 3, reason: "Older listing" };
}

export function computeModeLocationScore(user: UserProfile, opp: OpportunityForScoring): { score: number; reason: string } {
  let score = 0;
  const reasons: string[] = [];

  if (user.preferredModes.length > 0) {
    if (user.preferredModes.includes(opp.mode)) {
      score += 5;
      reasons.push(`${opp.mode} mode preferred`);
    }
  }

  if (user.preferredLocations.length > 0 && opp.location) {
    const locLower = opp.location.toLowerCase();
    const matched = user.preferredLocations.some(l => locLower.includes(l.toLowerCase()));
    if (matched) {
      score += 5;
      reasons.push(`Location match: ${opp.location}`);
    } else if (opp.mode === "online" && user.preferredLocations.includes("Remote")) {
      score += 5;
      reasons.push("Remote-friendly");
    }
  }

  return { score: Math.min(10, score), reason: reasons.join("; ") || "Mode/location neutral" };
}

/**
 * Main scoring function - pure, deterministic, unit-testable
 */
export function scoreOpportunity(user: UserProfile, opp: OpportunityForScoring): ScoredOpportunity {
  const tagResult = computeTagScore(user.interests, opp.tags);
  const typeResult = computeTypeScore(user.preferredTypes, opp.type);
  const eligResult = computeEligibilityScore(user, opp);
  const urgencyResult = computeUrgencyScore(opp.deadline);
  const recencyResult = computeRecencyScore(opp.createdAt);
  const modeLocResult = computeModeLocationScore(user, opp);

  const rawScore = tagResult.score + typeResult.score + eligResult.score + urgencyResult.score + recencyResult.score + modeLocResult.score;
  const normalizedScore = Math.min(1, rawScore / 100);

  const reasons = [
    tagResult.reason,
    typeResult.reason,
    eligResult.reason,
    urgencyResult.reason,
    recencyResult.reason,
    modeLocResult.reason,
  ].filter(Boolean);

  return {
    ...opp,
    score: rawScore,
    normalizedScore,
    reasons,
  };
}

/**
 * Get personalized feed for a user
 */
export async function getPersonalizedFeed(userId: string, limit = 20, offset = 0): Promise<ScoredOpportunity[]> {
  const user = await db.user.findUnique({
    where: { id: userId },
    include: { interests: true },
  });

  if (!user) throw new Error("User not found");

  const profile: UserProfile = {
    id: user.id,
    interests: user.interests.map(i => i.tag),
    skillLevel: user.skillLevel,
    year: user.year,
    branch: user.branch,
    preferredTypes: user.preferredTypes ? JSON.parse(user.preferredTypes) : [],
    preferredModes: user.preferredModes ? JSON.parse(user.preferredModes) : [],
    preferredLocations: user.preferredLocations ? JSON.parse(user.preferredLocations) : [],
  };

  // Fetch opportunities not already dismissed
  const dismissedIds = await db.savedOpportunity.findMany({
    where: { userId, status: "dismissed" },
    select: { opportunityId: true },
  });
  const dismissedSet = new Set(dismissedIds.map(d => d.opportunityId));

  const opportunities = await db.opportunity.findMany({
    where: {
      status: "approved",
      id: { notIn: Array.from(dismissedSet) },
      deadline: { gte: new Date() }, // Only future deadlines
    },
    orderBy: { createdAt: "desc" },
    take: 100, // Score top 100, then sort
  });

  const scored = opportunities
    .map(opp => scoreOpportunity(profile, {
      id: opp.id,
      title: opp.title,
      type: opp.type,
      tags: JSON.parse(opp.tags),
      organizer: opp.organizer,
      mode: opp.mode,
      location: opp.location,
      eligibility: opp.eligibility,
      deadline: opp.deadline,
      startDate: opp.startDate,
      createdAt: opp.createdAt,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(offset, offset + limit);

  return scored;
}

/**
 * Generate "Why recommended" summary for UI
 */
export function generateRecommendationExplanation(scored: ScoredOpportunity): string {
  // Pick top 2 most distinctive reasons
  const priorityReasons = scored.reasons
    .filter(r => r.includes("Matches") || r.includes("prefer") || r.includes("Deadline") || r.includes("Just posted"))
    .slice(0, 2);

  if (priorityReasons.length > 0) return priorityReasons.join(" • ");
  return scored.reasons.slice(0, 2).join(" • ");
}