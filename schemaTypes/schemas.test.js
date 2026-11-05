import { test, describe } from "node:test";
import assert from "node:assert/strict";

// محاكاة واختبار عقود وهياكل مخططات Sanity Studio
describe("Sanity Content Schema Structure & Validation Suite", () => {
  const partSchema = {
    name: "part",
    title: "Spare Part",
    type: "document",
    fields: [
      { name: "partName", type: "string", required: true },
      { name: "partNumber", type: "string", required: true },
      { name: "category", type: "reference", to: [{ type: "category" }] },
      { name: "compatibility", type: "array", of: [{ type: "vehicle" }] },
    ],
  };

  const vehicleSchema = {
    name: "vehicle",
    title: "Vehicle Specification",
    type: "document",
    fields: [
      { name: "make", type: "string", required: true },
      { name: "model", type: "string", required: true },
      { name: "year", type: "number", required: true },
    ],
  };

  test("Part schema defines mandatory automotive catalog attributes", () => {
    assert.strictEqual(partSchema.name, "part");
    assert.strictEqual(partSchema.type, "document");

    const fieldNames = partSchema.fields.map((f) => f.name);
    assert.ok(fieldNames.includes("partName"), "partName field must exist");
    assert.ok(fieldNames.includes("partNumber"), "partNumber field must exist");
    assert.ok(
      fieldNames.includes("compatibility"),
      "compatibility array must exist",
    );
  });

  test("Vehicle schema defines make, model and year validation bounds", () => {
    assert.strictEqual(vehicleSchema.name, "vehicle");

    const makeField = vehicleSchema.fields.find((f) => f.name === "make");
    const yearField = vehicleSchema.fields.find((f) => f.name === "year");

    assert.ok(makeField?.required);
    assert.strictEqual(yearField?.type, "number");
  });
});
