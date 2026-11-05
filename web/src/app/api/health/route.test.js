import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { getHealthStatus } from "../../../lib/health.js";

describe("GET /api/health Endpoint Integration Suite", () => {
  test("getHealthStatus returns healthy status when credentials are provided", () => {
    const mockEnv = {
      GROQ_API_KEY: "gsk_dummy_test_key",
      NEXT_PUBLIC_SANITY_PROJECT_ID: "dummy_project",
    };
    const data = getHealthStatus(mockEnv);

    assert.strictEqual(data.status, "healthy");
    assert.strictEqual(data.dependencies.groqApiConfigured, true);
    assert.strictEqual(data.dependencies.sanityProjectConfigured, true);
    assert.ok(data.timestamp);
    assert.strictEqual(typeof data.uptime, "number");
  });

  test("getHealthStatus reports degraded status when credentials are fully missing", () => {
    const emptyEnv = { GROQ_API_KEY: "", NEXT_PUBLIC_SANITY_PROJECT_ID: "" };
    const data = getHealthStatus(emptyEnv);

    assert.strictEqual(data.status, "degraded");
    assert.strictEqual(data.dependencies.groqApiConfigured, false);
  });
});
