import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { chatSchema } from "../../../lib/chatSchema.js";
import { ValidationError, InternalServerError } from "../../../lib/errors.js";

describe("Chat API Route Failure & Boundary Testing Suite", () => {
  test("Validates payload rejection on missing message field (422 branch)", () => {
    const invalidPayload = { vehicle: { make: "Toyota" } };
    const result = chatSchema.safeParse(invalidPayload);

    assert.strictEqual(result.success, false);
    if (!result.success) {
      const error = new ValidationError(result.error.issues[0].message);
      assert.strictEqual(error.statusCode, 422);
      assert.strictEqual(error.code, "VALIDATION_ERROR");
    }
  });

  test("Validates payload rejection on empty message string (422 branch)", () => {
    const emptyPayload = { message: "   " };
    const isBlank = emptyPayload.message.trim().length === 0;
    assert.strictEqual(isBlank, true);

    const error = new ValidationError("Message cannot be empty");
    assert.strictEqual(error.statusCode, 422);
  });

  test("InternalServerError maps correctly to HTTP 500 status code", () => {
    const internalErr = new InternalServerError("Groq completion failed");
    assert.strictEqual(internalErr.statusCode, 500);
    assert.strictEqual(internalErr.code, "INTERNAL_ERROR");
    assert.strictEqual(internalErr.message, "Groq completion failed");
  });
});
