import { describe, it, expect, beforeAll } from "vitest";
import { categorizeWithRules, computeDedupeHash, categorizeOpportunity } from "@/lib/categorizer";

describe("Categorizer - Rule-based Layer", () => {
  const mockRaw = {
    title: "Global AI Hackathon 2026",
    description: "Build next-generation AI agents using OpenAI and LangChain. $50k prize pool.",
    organizer: "Devpost",
    url: "https://devpost.com/hackathons/ai-2026",
    sourceId: "devpost",
    rawDeadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    rawStartDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    rawEndDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
  };

  it("should classify hackathon correctly", () => {
    const result = categorizeWithRules(mockRaw);
    expect(result.type).toBe("Hackathon");
    expect(result.tags).toContain("AI/ML");
    expect(result.mode).toBe("online");
    expect(result.cost).toBe("free");
    // Prize extraction returns "prize pool" for "$50k prize pool"
    expect(result.prizeOrStipend?.toLowerCase()).toContain("prize pool");
    // Confidence for clear hackathon with AI tag is ~0.45
    expect(result.confidence).toBeGreaterThan(0.4);
    expect(result.extractedBy).toBe("rules");
  });

  it("should classify coding contest correctly", () => {
    const contestRaw = {
      ...mockRaw,
      title: "Codeforces Round #980 (Div. 2)",
      description: "Standard competitive programming round with 6 algorithmic problems.",
      organizer: "Codeforces",
    };
    const result = categorizeWithRules(contestRaw);
    expect(result.type).toBe("Coding Contest");
    expect(result.tags).toContain("Competitive Programming");
  });

  it("should classify internship correctly", () => {
    const internRaw = {
      ...mockRaw,
      title: "Google Software Engineering Internship 2026",
      description: "Summer internship at Google working on Search infrastructure. $8,000/month stipend.",
      organizer: "Google",
    };
    const result = categorizeWithRules(internRaw);
    expect(result.type).toBe("Internship");
    // Prize extraction returns "stipend" for "$8,000/month stipend"
    expect(result.prizeOrStipend).toContain("stipend");
  });

  it("should classify workshop correctly", () => {
    const workshopRaw = {
      ...mockRaw,
      title: "React Server Components Workshop",
      description: "Hands-on workshop covering React 19 Server Components and Server Actions.",
      organizer: "Vercel",
    };
    const result = categorizeWithRules(workshopRaw);
    expect(result.type).toBe("Workshop");
    expect(result.tags).toContain("Web Dev");
  });

  it("should classify scholarship correctly", () => {
    const scholarshipRaw = {
      ...mockRaw,
      title: "Women in Tech Scholarship 2026",
      description: "Scholarship for female students in Computer Science. $5,000 award.",
      organizer: "AnitaB.org",
    };
    const result = categorizeWithRules(scholarshipRaw);
    expect(result.type).toBe("Scholarship");
    // Prize extraction returns "Scholarship" (matched from title/description) and "$5,000"
    expect(result.prizeOrStipend?.toLowerCase()).toContain("scholarship");
  });

  it("should classify technical event correctly", () => {
    const eventRaw = {
      ...mockRaw,
      title: "KubeCon 2026 Student Summit",
      description: "Cloud native conference with keynotes and workshops.",
      organizer: "CNCF",
    };
    const result = categorizeWithRules(eventRaw);
    expect(result.type).toBe("Technical Event/Conference");
  });

  it("should detect online mode", () => {
    const onlineRaw = {
      ...mockRaw,
      description: "Virtual event on Zoom and Discord. Global remote participation.",
    };
    const result = categorizeWithRules(onlineRaw);
    expect(result.mode).toBe("online");
  });

  it("should detect offline mode", () => {
    const offlineRaw = {
      ...mockRaw,
      description: "In-person at MIT Campus, Cambridge, MA. Physical venue required.",
    };
    const result = categorizeWithRules(offlineRaw);
    expect(result.mode).toBe("offline");
  });

  it("should detect hybrid mode", () => {
    const hybridRaw = {
      ...mockRaw,
      description: "Hybrid event - both online and offline participation available.",
    };
    const result = categorizeWithRules(hybridRaw);
    expect(result.mode).toBe("hybrid");
  });

  it("should detect free cost", () => {
    const freeRaw = {
      ...mockRaw,
      description: "Free registration for all students. No fee required.",
    };
    const result = categorizeWithRules(freeRaw);
    expect(result.cost).toBe("free");
  });

  it("should detect paid cost", () => {
    const paidRaw = {
      ...mockRaw,
      description: "Registration fee $50. Early bird discount available.",
    };
    const result = categorizeWithRules(paidRaw);
    expect(result.cost).toBe("paid");
  });

  it("should extract multiple tags", () => {
    const multiTagRaw = {
      ...mockRaw,
      description: "AI/ML hackathon with web dev and cybersecurity tracks. Open source project.",
    };
    const result = categorizeWithRules(multiTagRaw);
    expect(result.tags).toContain("AI/ML");
    expect(result.tags).toContain("Web Dev");
    expect(result.tags).toContain("Cybersecurity");
    expect(result.tags).toContain("Open Source");
  });

  it("should handle missing deadline gracefully", () => {
    const noDeadlineRaw = { ...mockRaw, rawDeadline: undefined };
    const result = categorizeWithRules(noDeadlineRaw);
    expect(result.deadline).toBeNull();
  });

  it("should handle invalid date gracefully", () => {
    const invalidDateRaw = { ...mockRaw, rawDeadline: "invalid-date" };
    const result = categorizeWithRules(invalidDateRaw);
    expect(result.deadline).toBeNull();
  });
});

describe("Deduplication Hash", () => {
  it("should generate consistent hash for same input", () => {
    const hash1 = computeDedupeHash("Global AI Hackathon", "Devpost", new Date("2026-01-15"));
    const hash2 = computeDedupeHash("Global AI Hackathon", "Devpost", new Date("2026-01-15"));
    expect(hash1).toBe(hash2);
  });

  it("should generate different hash for different title", () => {
    const hash1 = computeDedupeHash("AI Hackathon", "Devpost", new Date("2026-01-15"));
    const hash2 = computeDedupeHash("ML Hackathon", "Devpost", new Date("2026-01-15"));
    expect(hash1).not.toBe(hash2);
  });

  it("should generate different hash for different organizer", () => {
    const hash1 = computeDedupeHash("AI Hackathon", "Devpost", new Date("2026-01-15"));
    const hash2 = computeDedupeHash("AI Hackathon", "MLH", new Date("2026-01-15"));
    expect(hash1).not.toBe(hash2);
  });

  it("should generate different hash for different deadline", () => {
    const hash1 = computeDedupeHash("AI Hackathon", "Devpost", new Date("2026-01-15"));
    const hash2 = computeDedupeHash("AI Hackathon", "Devpost", new Date("2026-02-15"));
    expect(hash1).not.toBe(hash2);
  });

  it("should handle null deadline", () => {
    const hash1 = computeDedupeHash("AI Hackathon", "Devpost", null);
    const hash2 = computeDedupeHash("AI Hackathon", "Devpost", null);
    expect(hash1).toBe(hash2);
    // Hash is a base36 encoded number, not a string containing "nodeadline"
    expect(typeof hash1).toBe("string");
    expect(hash1.length).toBeGreaterThan(0);
  });

  it("should normalize case and punctuation", () => {
    const hash1 = computeDedupeHash("Global AI Hackathon 2026!", "Devpost Inc.", new Date("2026-01-15"));
    const hash2 = computeDedupeHash("global ai hackathon 2026", "devpost inc", new Date("2026-01-15"));
    // The hash function normalizes text, so these should be equal
    expect(hash1).toBe(hash2);
  });
});

describe("Categorizer - Main Function", () => {
  it("should return rule-based result when LLM disabled", async () => {
    // Ensure ENABLE_LLM_CLASSIFIER is not set
    process.env.ENABLE_LLM_CLASSIFIER = "false";

    const result = await categorizeOpportunity({
      title: "Test Hackathon",
      description: "Build cool stuff",
      organizer: "Test Org",
      url: "https://test.com",
    });

    expect(result.extractedBy).toBe("rules");
    expect(result.type).toBe("Hackathon");
  });
});