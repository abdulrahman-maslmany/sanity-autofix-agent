import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { logger } from "./logger.ts";

describe("Structured Logger Transport & Serialization Suite", () => {
  test("logger.info outputs valid JSON with level, message, and timestamp", () => {
    let capturedOutput = "";
    const originalLog = console.log;
    console.log = (msg) => {
      capturedOutput = msg;
    };

    try {
      logger.info("Test telemetry event", {
        route: "/api/health",
        status: 200,
      });
      const parsed = JSON.parse(capturedOutput);

      assert.strictEqual(parsed.level, "INFO");
      assert.strictEqual(parsed.message, "Test telemetry event");
      assert.strictEqual(parsed.route, "/api/health");
      assert.strictEqual(parsed.status, 200);
      assert.ok(parsed.timestamp);
    } finally {
      console.log = originalLog;
    }
  });

  test("logger.error properly serializes Error objects and context metadata", () => {
    let capturedError = "";
    const originalError = console.error;
    console.error = (msg) => {
      capturedError = msg;
    };

    try {
      const simulatedError = new Error("Database connection timeout");
      logger.error("Failed processing request", simulatedError, {
        route: "/api/chat",
      });
      const parsed = JSON.parse(capturedError);

      assert.strictEqual(parsed.level, "ERROR");
      assert.strictEqual(parsed.message, "Failed processing request");
      assert.strictEqual(parsed.error, "Database connection timeout");
      assert.strictEqual(parsed.route, "/api/chat");
    } finally {
      console.error = originalError;
    }
  });
});
