// Test setup file
import { beforeAll, afterAll, vi } from "vitest";

// Set test environment variables
(process.env as Record<string, string>).NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret-key";
process.env.DATABASE_URL = "file:./test.db";
process.env.ENABLE_LLM_CLASSIFIER = "false";

// Global test timeout
vi.setConfig({ testTimeout: 10000 });