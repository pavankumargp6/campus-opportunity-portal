import { describe, it, expect, beforeAll } from "vitest";
import {
  scoreOpportunity,
  computeTagScore,
  computeTypeScore,
  computeEligibilityScore,
  computeUrgencyScore,
  computeRecencyScore,
  computeModeLocationScore,
  jaccardSimilarity,
  generateRecommendationExplanation,
} from "@/lib/recommendations";

describe("Recommendation Scoring - Core Functions", () => {
  const mockUser = {
    id: "user-1",
    interests: ["AI/ML", "Web Dev"],
    skillLevel: "Intermediate",
    year: "3rd Year",
    branch: "Computer Science",
    preferredTypes: ["Hackathon", "Internship"],
    preferredModes: ["online", "hybrid"],
    preferredLocations: ["Remote", "Bengaluru"],
  };

  const mockOpportunity = {
    id: "opp-1",
    title: "Global AI Hackathon",
    type: "Hackathon",
    tags: ["AI/ML", "Web Dev", "Open Source"],
    organizer: "Devpost",
    mode: "online",
    location: "Remote",
    eligibility: "Open to all 3rd and 4th year CS students",
    deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    startDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  };

  describe("jaccardSimilarity", () => {
    it("should return 1 for identical arrays", () => {
      expect(jaccardSimilarity(["a", "b"], ["a", "b"])).toBe(1);
    });

    it("should return 0 for disjoint arrays", () => {
      expect(jaccardSimilarity(["a", "b"], ["c", "d"])).toBe(0);
    });

    it("should return correct partial overlap", () => {
      expect(jaccardSimilarity(["a", "b", "c"], ["b", "c", "d"])).toBeCloseTo(0.5);
    });

    it("should handle empty arrays", () => {
      expect(jaccardSimilarity([], [])).toBe(1);
      expect(jaccardSimilarity(["a"], [])).toBe(0);
    });
  });

  describe("computeTagScore", () => {
    it("should give high score for matching interests", () => {
      const result = computeTagScore(["AI/ML", "Web Dev"], ["AI/ML", "Web Dev", "Open Source"]);
      expect(result.score).toBeGreaterThan(25);
      expect(result.reason).toContain("AI/ML");
      expect(result.reason).toContain("Web Dev");
    });

    it("should give medium score for partial match", () => {
      const result = computeTagScore(["AI/ML", "Web Dev"], ["AI/ML", "Cybersecurity"]);
      expect(result.score).toBeGreaterThan(0);
      expect(result.score).toBeLessThan(30);
    });

    it("should give base score for no interests", () => {
      const result = computeTagScore([], ["AI/ML"]);
      expect(result.score).toBe(20);
      expect(result.reason).toContain("No interests set");
    });

    it("should give low score for no match", () => {
      const result = computeTagScore(["AI/ML"], ["Cybersecurity", "Blockchain"]);
      expect(result.score).toBe(0);
      expect(result.reason).toBe("Explore new domains");
    });
  });

  describe("computeTypeScore", () => {
    it("should give max score for preferred type", () => {
      const result = computeTypeScore(["Hackathon", "Internship"], "Hackathon");
      expect(result.score).toBe(20);
      expect(result.reason).toContain("prefer Hackathons");
    });

    it("should give low score for non-preferred type", () => {
      const result = computeTypeScore(["Hackathon"], "Workshop");
      expect(result.score).toBe(5);
      expect(result.reason).toContain("Not in your preferred types");
    });

    it("should give base score for empty preferences", () => {
      const result = computeTypeScore([], "Hackathon");
      expect(result.score).toBe(10);
    });
  });

  describe("computeEligibilityScore", () => {
    it("should give high score for matching year", () => {
      const opp = { ...mockOpportunity, eligibility: "Open to 3rd year CS students" };
      const result = computeEligibilityScore(mockUser, opp);
      expect(result.score).toBeGreaterThanOrEqual(15);
      expect(result.reason).toContain("3rd Year");
    });

    it("should give medium score for open eligibility", () => {
      const opp = { ...mockOpportunity, eligibility: "Open to all students" };
      const result = computeEligibilityScore(mockUser, opp);
      expect(result.score).toBeGreaterThanOrEqual(10);
    });

    it("should give lower score for mismatched year", () => {
      const opp = { ...mockOpportunity, eligibility: "Only for 1st year students" };
      const result = computeEligibilityScore(mockUser, opp);
      expect(result.score).toBeLessThan(15);
    });

    it("should handle missing eligibility", () => {
      const opp = { ...mockOpportunity, eligibility: null };
      const result = computeEligibilityScore(mockUser, opp);
      expect(result.score).toBe(10);
    });
  });

  describe("computeUrgencyScore", () => {
    it("should give max score for today deadline", () => {
      const today = new Date();
      const result = computeUrgencyScore(today);
      expect(result.score).toBe(15);
    });

    it("should give high score for 3 days", () => {
      const in3Days = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
      const result = computeUrgencyScore(in3Days);
      expect(result.score).toBe(14);
    });

    it("should give medium score for 1 week", () => {
      const inWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const result = computeUrgencyScore(inWeek);
      expect(result.score).toBe(12);
    });

    it("should give low score for distant deadline", () => {
      const inMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      const result = computeUrgencyScore(inMonth);
      expect(result.score).toBe(8);
    });

    it("should give zero for past deadline", () => {
      const past = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const result = computeUrgencyScore(past);
      expect(result.score).toBe(0);
    });

    it("should handle null deadline", () => {
      const result = computeUrgencyScore(null);
      expect(result.score).toBe(5);
    });
  });

  describe("computeRecencyScore", () => {
    it("should give max score for just posted", () => {
      const justNow = new Date();
      const result = computeRecencyScore(justNow);
      expect(result.score).toBe(10);
    });

    it("should give high score for this week", () => {
      const thisWeek = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
      const result = computeRecencyScore(thisWeek);
      expect(result.score).toBe(8);
    });

    it("should give base score for older", () => {
      const old = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const result = computeRecencyScore(old);
      expect(result.score).toBe(3);
    });
  });

  describe("computeModeLocationScore", () => {
    it("should give score for matching mode", () => {
      const user = { ...mockUser, preferredModes: ["online"] };
      const opp = { ...mockOpportunity, mode: "online", location: "Remote" };
      const result = computeModeLocationScore(user, opp);
      expect(result.score).toBeGreaterThanOrEqual(5);
    });

    it("should give score for matching location", () => {
      const user = { ...mockUser, preferredLocations: ["Bengaluru"] };
      const opp = { ...mockOpportunity, mode: "offline", location: "Bengaluru, India" };
      const result = computeModeLocationScore(user, opp);
      expect(result.score).toBeGreaterThanOrEqual(5);
    });

    it("should give score for remote when online preferred", () => {
      const user = { ...mockUser, preferredModes: ["online"], preferredLocations: ["Remote"] };
      const opp = { ...mockOpportunity, mode: "online", location: "Remote" };
      const result = computeModeLocationScore(user, opp);
      expect(result.score).toBeGreaterThanOrEqual(5);
    });
  });

  describe("scoreOpportunity - Integration", () => {
    it("should produce score between 0-100", () => {
      const result = scoreOpportunity(mockUser, mockOpportunity);
      expect(result.score).toBeGreaterThanOrEqual(0);
      expect(result.score).toBeLessThanOrEqual(100);
      expect(result.normalizedScore).toBeGreaterThanOrEqual(0);
      expect(result.normalizedScore).toBeLessThanOrEqual(1);
    });

    it("should include reasons array", () => {
      const result = scoreOpportunity(mockUser, mockOpportunity);
      expect(result.reasons).toBeInstanceOf(Array);
      expect(result.reasons.length).toBeGreaterThan(0);
    });

    it("should rank matching opportunity higher than non-matching", () => {
      const matchingOpp = { ...mockOpportunity, type: "Hackathon", tags: ["AI/ML", "Web Dev"] };
      const nonMatchingOpp = {
        ...mockOpportunity,
        id: "opp-2",
        type: "Workshop",
        tags: ["Cybersecurity", "Blockchain"],
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      };

      const matchScore = scoreOpportunity(mockUser, matchingOpp).score;
      const nonMatchScore = scoreOpportunity(mockUser, nonMatchingOpp).score;

      expect(matchScore).toBeGreaterThan(nonMatchScore);
    });
  });

  describe("generateRecommendationExplanation", () => {
    it("should return explanation string", () => {
      const scored = scoreOpportunity(mockUser, mockOpportunity);
      const explanation = generateRecommendationExplanation(scored);
      expect(typeof explanation).toBe("string");
      expect(explanation.length).toBeGreaterThan(0);
    });

    it("should include top reasons", () => {
      const scored = scoreOpportunity(mockUser, mockOpportunity);
      const explanation = generateRecommendationExplanation(scored);
      // Should contain at least one reason from the scored reasons
      const hasReason = scored.reasons.some(r => explanation.includes(r.split(" ")[0]));
      expect(hasReason).toBe(true);
    });
  });
});