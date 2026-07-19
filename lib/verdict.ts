// Pure pass/fail + verdict logic. No I/O — unit-tested in lib/verdict.test.ts.

import type { Comparison, Verdict } from "./domain";

export type ThresholdLike = {
  comparison: Comparison;
  minValue: number | null;
  maxValue: number | null;
  required: boolean;
};

export type ParamLike = ThresholdLike & {
  key: string;
  name: string;
  unit: string;
};

/**
 * Evaluate a single numeric measurement against a parameter's threshold.
 * Returns `true` (pass), `false` (fail), or `null` when it cannot be judged
 * (no value supplied, or an informational parameter with no threshold).
 */
export const evaluateValue = (
  param: ThresholdLike,
  value: number | null | undefined,
): boolean | null => {
  if (param.comparison === "INFO") return null;
  if (value === null || value === undefined || Number.isNaN(value)) return null;

  switch (param.comparison) {
    case "MAX_ZERO":
      return value <= 0;
    case "MAX":
      return param.maxValue === null ? null : value <= param.maxValue;
    case "MIN":
      return param.minValue === null ? null : value >= param.minValue;
    case "RANGE":
      if (param.minValue === null || param.maxValue === null) return null;
      return value >= param.minValue && value <= param.maxValue;
    default:
      return null;
  }
};

/** Human-readable reason for a failing value, e.g. "Nitrate 62 > 50 mg/L". */
export const failureReason = (param: ParamLike, value: number): string => {
  switch (param.comparison) {
    case "MAX_ZERO":
      return `${param.name} ${value} ${param.unit} detected (must be 0)`;
    case "MAX":
      return `${param.name} ${value} > ${param.maxValue} ${param.unit}`;
    case "MIN":
      return `${param.name} ${value} < ${param.minValue} ${param.unit}`;
    case "RANGE":
      return `${param.name} ${value} outside ${param.minValue}–${param.maxValue} ${param.unit}`;
    default:
      return `${param.name} out of range`;
  }
};

export type MeasuredValue = { parameterKey: string; value: number | null };

export type VerdictResult = {
  verdict: Verdict;
  failures: { key: string; name: string; value: number; reason: string }[];
  warnings: { key: string; name: string; value: number; reason: string }[];
  missingRequired: string[];
  // pass flag per supplied parameter key (null when not judgeable)
  passByKey: Record<string, boolean | null>;
};

/**
 * Compute an overall verdict for one reading.
 *   INCOMPLETE — a required parameter has no value
 *   UNSAFE     — a required parameter fails its threshold
 *   SAFE       — all required parameters pass
 * Non-required parameters that fail are reported as `warnings` and do not, on
 * their own, make a complete reading UNSAFE.
 */
export const computeVerdict = (
  params: ParamLike[],
  measured: MeasuredValue[],
): VerdictResult => {
  const valueByKey = new Map<string, number | null>();
  for (const m of measured) valueByKey.set(m.parameterKey, m.value);

  const failures: VerdictResult["failures"] = [];
  const warnings: VerdictResult["warnings"] = [];
  const missingRequired: string[] = [];
  const passByKey: Record<string, boolean | null> = {};

  for (const param of params) {
    const has = valueByKey.has(param.key);
    const value = has ? valueByKey.get(param.key)! : null;
    const hasValue = value !== null && value !== undefined && !Number.isNaN(value);

    if (param.required && !hasValue) {
      missingRequired.push(param.key);
    }

    const pass = evaluateValue(param, value);
    if (has) passByKey[param.key] = pass;

    if (pass === false && hasValue) {
      const entry = { key: param.key, name: param.name, value: value as number, reason: failureReason(param, value as number) };
      if (param.required) failures.push(entry);
      else warnings.push(entry);
    }
  }

  let verdict: Verdict;
  if (missingRequired.length > 0) verdict = "INCOMPLETE";
  else if (failures.length > 0) verdict = "UNSAFE";
  else verdict = "SAFE";

  return { verdict, failures, warnings, missingRequired, passByKey };
};
