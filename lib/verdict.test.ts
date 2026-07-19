import { describe, it, expect } from "vitest";
import { STANDARD_PARAMETERS } from "./domain";
import { computeVerdict, evaluateValue, type ParamLike } from "./verdict";

const params: ParamLike[] = STANDARD_PARAMETERS.map((p) => ({
  key: p.key,
  name: p.name,
  unit: p.unit,
  comparison: p.comparison,
  minValue: p.minValue,
  maxValue: p.maxValue,
  required: p.required,
}));

const byKey = (key: string) => params.find((p) => p.key === key)!;

// A complete set of passing required measurements.
const passingRequired = [
  { parameterKey: "ecoli", value: 0 },
  { parameterKey: "coliforms", value: 0 },
  { parameterKey: "ph", value: 7.2 },
  { parameterKey: "turbidity", value: 1 },
  { parameterKey: "chlorine", value: 0.3 },
  { parameterKey: "nitrate", value: 10 },
  { parameterKey: "nitrite", value: 0.1 },
];

describe("evaluateValue", () => {
  it("MAX_ZERO passes at 0 and fails above 0", () => {
    expect(evaluateValue(byKey("ecoli"), 0)).toBe(true);
    expect(evaluateValue(byKey("ecoli"), 3)).toBe(false);
  });

  it("RANGE passes inside and fails outside", () => {
    expect(evaluateValue(byKey("ph"), 7)).toBe(true);
    expect(evaluateValue(byKey("ph"), 5)).toBe(false);
    expect(evaluateValue(byKey("ph"), 10)).toBe(false);
  });

  it("MAX passes at/under and fails over the limit", () => {
    expect(evaluateValue(byKey("nitrate"), 50)).toBe(true);
    expect(evaluateValue(byKey("nitrate"), 62)).toBe(false);
  });

  it("INFO and missing values are not judgeable (null)", () => {
    expect(evaluateValue(byKey("temperature"), 18)).toBeNull();
    expect(evaluateValue(byKey("ph"), null)).toBeNull();
  });
});

describe("computeVerdict", () => {
  it("is SAFE when all required parameters pass", () => {
    const result = computeVerdict(params, passingRequired);
    expect(result.verdict).toBe("SAFE");
    expect(result.failures).toHaveLength(0);
  });

  it("is UNSAFE when a required parameter fails, with a reason", () => {
    const measured = passingRequired.map((m) =>
      m.parameterKey === "nitrate" ? { ...m, value: 62 } : m,
    );
    const result = computeVerdict(params, measured);
    expect(result.verdict).toBe("UNSAFE");
    expect(result.failures.map((f) => f.key)).toContain("nitrate");
    expect(result.failures[0].reason).toMatch(/Nitrate.*62 > 50 mg\/L/);
  });

  it("is INCOMPLETE when a required parameter is missing", () => {
    const measured = passingRequired.filter((m) => m.parameterKey !== "chlorine");
    const result = computeVerdict(params, measured);
    expect(result.verdict).toBe("INCOMPLETE");
    expect(result.missingRequired).toContain("chlorine");
  });

  it("treats a failing non-required parameter as a warning, still SAFE", () => {
    const measured = [...passingRequired, { parameterKey: "iron", value: 500 }];
    const result = computeVerdict(params, measured);
    expect(result.verdict).toBe("SAFE");
    expect(result.warnings.map((w) => w.key)).toContain("iron");
    expect(result.failures).toHaveLength(0);
  });

  it("detects microbiological contamination as UNSAFE", () => {
    const measured = passingRequired.map((m) =>
      m.parameterKey === "ecoli" ? { ...m, value: 8 } : m,
    );
    const result = computeVerdict(params, measured);
    expect(result.verdict).toBe("UNSAFE");
    expect(result.failures.map((f) => f.key)).toContain("ecoli");
  });
});
