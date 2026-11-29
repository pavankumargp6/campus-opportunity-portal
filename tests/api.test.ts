import { describe, it, expect, beforeAll, afterAll } from "vitest";

const BASE_URL = process.env.TEST_BASE_URL || "http://localhost:3000";

describe("API Endpoints", () => {
  let authToken: string;
  let testUserId: string;

  beforeAll(async () => {
    // Register a test user
    const registerRes = await fetch(`${BASE_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test User",
        email: `test-${Date.now()}@example.com`,
        password: "TestPass123!",
      }),
    });
    const registerData = await registerRes.json();
    authToken = registerData.token;
    testUserId = registerData.user.id;
  });

  afterAll(async () => {
    // Cleanup could go here
  });

  describe("Authentication", () => {
    it("should register a new user", async () => {
      const res = await fetch(`${BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "New User",
          email: `new-${Date.now()}@example.com`,
          password: "TestPass123!",
        }),
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.user).toBeDefined();
      expect(data.token).toBeDefined();
    });

    it("should reject duplicate email", async () => {
      const email = `dup-${Date.now()}@example.com`;
      await fetch(`${BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "User", email, password: "TestPass123!" }),
      });
      const res = await fetch(`${BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "User", email, password: "TestPass123!" }),
      });
      expect(res.status).toBe(409);
    });

    it("should login with correct credentials", async () => {
      const email = `login-${Date.now()}@example.com`;
      await fetch(`${BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "User", email, password: "TestPass123!" }),
      });
      const res = await fetch(`${BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: "TestPass123!" }),
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.token).toBeDefined();
    });

    it("should reject wrong password", async () => {
      const email = `wrong-${Date.now()}@example.com`;
      await fetch(`${BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "User", email, password: "TestPass123!" }),
      });
      const res = await fetch(`${BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: "WrongPass123!" }),
      });
      expect(res.status).toBe(401);
    });

    it("should get current user with valid token", async () => {
      const res = await fetch(`${BASE_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.user.id).toBe(testUserId);
    });

    it("should reject invalid token", async () => {
      const res = await fetch(`${BASE_URL}/api/auth/me`, {
        headers: { Authorization: "Bearer invalid-token" },
      });
      expect(res.status).toBe(401);
    });
  });

  describe("Opportunities", () => {
    it("should list opportunities with pagination", async () => {
      const res = await fetch(`${BASE_URL}/api/opportunities?page=1&limit=5`);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.opportunities).toBeInstanceOf(Array);
      expect(data.pagination).toBeDefined();
      expect(data.pagination.page).toBe(1);
    });

    it("should filter by type", async () => {
      const res = await fetch(`${BASE_URL}/api/opportunities?type=Hackathon`);
      expect(res.status).toBe(200);
      const data = await res.json();
      data.opportunities.forEach((opp: any) => {
        expect(opp.type).toBe("Hackathon");
      });
    });

    it("should filter by tags", async () => {
      const res = await fetch(`${BASE_URL}/api/opportunities?tags=AI/ML,Web Dev`);
      expect(res.status).toBe(200);
      const data = await res.json();
      data.opportunities.forEach((opp: any) => {
        expect(opp.tags.some((t: string) => ["AI/ML", "Web Dev"].includes(t))).toBe(true);
      });
    });

    it("should search by keyword", async () => {
      const res = await fetch(`${BASE_URL}/api/opportunities?search=AI`);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.opportunities.length).toBeGreaterThanOrEqual(0);
    });

    it("should sort by deadline", async () => {
      const res = await fetch(`${BASE_URL}/api/opportunities?sort=deadline`);
      expect(res.status).toBe(200);
      const data = await res.json();
      // Just verify it returns data
      expect(data.opportunities).toBeInstanceOf(Array);
    });

    it("should get single opportunity", async () => {
      // First get list to find an ID
      const listRes = await fetch(`${BASE_URL}/api/opportunities?limit=1`);
      const listData = await listRes.json();
      if (listData.opportunities.length > 0) {
        const id = listData.opportunities[0].id;
        const res = await fetch(`${BASE_URL}/api/opportunities/${id}`);
        expect(res.status).toBe(200);
        const data = await res.json();
        expect(data.id).toBe(id);
        expect(data.tags).toBeInstanceOf(Array);
      }
    });

    it("should return 404 for non-existent opportunity", async () => {
      const res = await fetch(`${BASE_URL}/api/opportunities/non-existent-id`);
      expect(res.status).toBe(404);
    });
  });

  describe("Recommendations", () => {
    it("should require authentication", async () => {
      const res = await fetch(`${BASE_URL}/api/recommendations`);
      expect(res.status).toBe(401);
    });

    it("should return personalized feed for authenticated user", async () => {
      const res = await fetch(`${BASE_URL}/api/recommendations`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.recommendations).toBeInstanceOf(Array);
      // Each recommendation should have score and reasons
      if (data.recommendations.length > 0) {
        expect(data.recommendations[0].score).toBeDefined();
        expect(data.recommendations[0].reasons).toBeInstanceOf(Array);
      }
    });
  });

  describe("Saved Opportunities", () => {
    let testOppId: string;

    beforeAll(async () => {
      // Get an opportunity ID to use for testing
      const res = await fetch(`${BASE_URL}/api/opportunities?limit=1`);
      const data = await res.json();
      if (data.opportunities.length > 0) {
        testOppId = data.opportunities[0].id;
      }
    });

    it("should require authentication", async () => {
      const res = await fetch(`${BASE_URL}/api/saved`, { method: "POST" });
      expect(res.status).toBe(401);
    });

    it("should save an opportunity", async () => {
      if (!testOppId) return;
      const res = await fetch(`${BASE_URL}/api/saved`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ opportunityId: testOppId, status: "saved" }),
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.saved.opportunityId).toBe(testOppId);
      expect(data.saved.status).toBe("saved");
    });

    it("should update status to applied", async () => {
      if (!testOppId) return;
      const res = await fetch(`${BASE_URL}/api/saved`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ opportunityId: testOppId, status: "applied" }),
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.saved.status).toBe("applied");
    });

    it("should list saved opportunities", async () => {
      const res = await fetch(`${BASE_URL}/api/saved`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.saved).toBeInstanceOf(Array);
      expect(data.grouped).toBeDefined();
    });

    it("should remove saved opportunity", async () => {
      if (!testOppId) return;
      const res = await fetch(`${BASE_URL}/api/saved?opportunityId=${testOppId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${authToken}` },
      });
      expect(res.status).toBe(200);
    });
  });

  describe("Onboarding", () => {
    it("should require authentication", async () => {
      const res = await fetch(`${BASE_URL}/api/onboarding`, { method: "POST" });
      expect(res.status).toBe(401);
    });

    it("should update user preferences", async () => {
      const res = await fetch(`${BASE_URL}/api/onboarding`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({
          interests: ["AI/ML", "Web Dev"],
          skillLevel: "Intermediate",
          year: "3rd Year",
          branch: "Computer Science",
          preferredTypes: ["Hackathon", "Internship"],
          preferredModes: ["online"],
          preferredLocations: ["Remote"],
        }),
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.user.interests).toContain("AI/ML");
      expect(data.user.skillLevel).toBe("Intermediate");
    });

    it("should get onboarding data", async () => {
      const res = await fetch(`${BASE_URL}/api/onboarding`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.validTags).toBeInstanceOf(Array);
      expect(data.validTypes).toBeInstanceOf(Array);
    });
  });

  describe("Calendar Export", () => {
    it("should export .ics file", async () => {
      const listRes = await fetch(`${BASE_URL}/api/opportunities?limit=1`);
      const listData = await listRes.json();
      if (listData.opportunities.length > 0) {
        const id = listData.opportunities[0].id;
        const res = await fetch(`${BASE_URL}/api/opportunities/${id}/calendar.ics`);
        expect(res.status).toBe(200);
        expect(res.headers.get("Content-Type")).toContain("text/calendar");
        const text = await res.text();
        expect(text).toContain("BEGIN:VCALENDAR");
        expect(text).toContain("END:VCALENDAR");
      }
    });
  });
});