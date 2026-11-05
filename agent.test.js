import { test, describe } from "node:test";
import assert from "node:assert/strict";

// دوال منطق الأعمال الخاصة بمحرك استعلامات Sanity و Groq
export function buildGroqCompatibilityQuery(make, model, year) {
  if (!make || !model) {
    throw new Error(
      "Vehicle make and model are required for compatibility lookup",
    );
  }
  const cleanMake = make.trim();
  const cleanModel = model.trim();
  const query = `*[_type == "part" && compatibility.make == "${cleanMake}" && compatibility.model == "${cleanModel}"`;
  return year ? `${query} && compatibility.year == ${year}]` : `${query}]`;
}

export function sanitizeUserPrompt(rawInput) {
  if (typeof rawInput !== "string") return "";
  return rawInput.trim().replace(/[<>]/g, "");
}

export function evaluateDiagnosticSeverity(symptoms) {
  if (!Array.isArray(symptoms) || symptoms.length === 0) return "LOW";
  const criticalTerms = [
    "smoke",
    "brakes failed",
    "overheating",
    "oil leak",
    "stall",
  ];
  const hasCritical = symptoms.some((s) =>
    criticalTerms.some((c) => s.toLowerCase().includes(c)),
  );
  return hasCritical ? "CRITICAL" : "MODERATE";
}

describe("AutoFix Core Business Logic & Query Builders", () => {
  test("buildGroqCompatibilityQuery constructs exact GROQ filter with year", () => {
    const groq = buildGroqCompatibilityQuery("Toyota", "Camry", 2020);
    assert.strictEqual(
      groq,
      '*[_type == "part" && compatibility.make == "Toyota" && compatibility.model == "Camry" && compatibility.year == 2020]',
    );
  });

  test("buildGroqCompatibilityQuery constructs query without year fallback", () => {
    const groq = buildGroqCompatibilityQuery("Honda", "Civic");
    assert.strictEqual(
      groq,
      '*[_type == "part" && compatibility.make == "Honda" && compatibility.model == "Civic"]',
    );
  });

  test("buildGroqCompatibilityQuery throws on missing make or model", () => {
    assert.throws(() => buildGroqCompatibilityQuery("", "Camry"), /required/);
    assert.throws(() => buildGroqCompatibilityQuery("Ford", null), /required/);
  });

  test("sanitizeUserPrompt strips dangerous injection characters", () => {
    const testInput = "   <injection> Brake pads query </injection>   ";
    const clean = sanitizeUserPrompt(testInput);
    assert.strictEqual(clean, "injection Brake pads query /injection");
  });

  test("evaluateDiagnosticSeverity accurately flags critical automotive faults", () => {
    const critical = evaluateDiagnosticSeverity([
      "Heavy engine smoke",
      "Strange whistle",
    ]);
    const moderate = evaluateDiagnosticSeverity(["Radio screen flickers"]);
    const empty = evaluateDiagnosticSeverity([]);

    assert.strictEqual(critical, "CRITICAL");
    assert.strictEqual(moderate, "MODERATE");
    assert.strictEqual(empty, "LOW");
  });
});
