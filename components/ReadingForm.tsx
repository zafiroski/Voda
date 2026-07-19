"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { computeVerdict, type ParamLike } from "@/lib/verdict";
import type { Comparison } from "@/lib/domain";
import VerdictBadge from "@/components/VerdictBadge";

export type ParamDTO = {
  id: string;
  key: string;
  name: string;
  unit: string;
  minValue: number | null;
  maxValue: number | null;
  comparison: Comparison;
  required: boolean;
};

export type CityDTO = { id: string; name: string };

export type ExistingReading = {
  id: string;
  cityId: string;
  sampledAt: string; // ISO
  samplingPoint: string | null;
  notes: string | null;
  values: { parameterId: string; value: number | null }[];
};

const thresholdHint = (p: ParamDTO): string => {
  switch (p.comparison) {
    case "MAX_ZERO":
      return "must be 0";
    case "MAX":
      return `≤ ${p.maxValue} ${p.unit}`;
    case "MIN":
      return `≥ ${p.minValue} ${p.unit}`;
    case "RANGE":
      return `${p.minValue}–${p.maxValue} ${p.unit}`;
    default:
      return "informational";
  }
};

const todayIso = () => new Date().toISOString().slice(0, 10);

const ReadingForm = ({
  cities,
  parameters,
  existing,
}: {
  cities: CityDTO[];
  parameters: ParamDTO[];
  existing?: ExistingReading;
}) => {
  const router = useRouter();

  const [cityId, setCityId] = useState(existing?.cityId ?? cities[0]?.id ?? "");
  const [sampledAt, setSampledAt] = useState(
    existing ? existing.sampledAt.slice(0, 10) : todayIso(),
  );
  const [samplingPoint, setSamplingPoint] = useState(existing?.samplingPoint ?? "");
  const [notes, setNotes] = useState(existing?.notes ?? "");

  const [values, setValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    if (existing) {
      for (const v of existing.values) {
        init[v.parameterId] = v.value === null ? "" : String(v.value);
      }
    }
    return init;
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setValue = (id: string, v: string) =>
    setValues((prev) => ({ ...prev, [id]: v }));

  // Live verdict preview (matches server-side computation).
  const preview = useMemo(() => {
    const paramLikes: ParamLike[] = parameters.map((p) => ({
      key: p.key,
      name: p.name,
      unit: p.unit,
      comparison: p.comparison,
      minValue: p.minValue,
      maxValue: p.maxValue,
      required: p.required,
    }));
    const measured = parameters
      .map((p) => {
        const raw = values[p.id];
        const num = raw === undefined || raw.trim() === "" ? null : Number(raw);
        return { parameterKey: p.key, value: num !== null && Number.isNaN(num) ? null : num };
      })
      .filter((m) => m.value !== null);
    return computeVerdict(paramLikes, measured);
  }, [parameters, values]);

  const onSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const body = {
      cityId,
      sampledAt,
      samplingPoint: samplingPoint.trim() || null,
      notes: notes.trim() || null,
      values: parameters.map((p) => {
        const raw = values[p.id];
        const num = raw === undefined || raw.trim() === "" ? null : Number(raw);
        return { parameterId: p.id, value: num !== null && Number.isNaN(num) ? null : num };
      }),
    };

    try {
      const res = await fetch(
        existing ? `/api/readings/${existing.id}` : "/api/readings",
        {
          method: existing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
      );
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Failed to save reading.");
        setSubmitting(false);
        return;
      }
      router.push(`/cities/${cityId}`);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Left: sample metadata + parameters */}
      <div className="space-y-6 lg:col-span-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">City</label>
              <select
                value={cityId}
                onChange={(e) => setCityId(e.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
              >
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Sample date</label>
              <input
                type="date"
                value={sampledAt}
                onChange={(e) => setSampledAt(e.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700">
                Sampling point <span className="text-slate-400">(optional)</span>
              </label>
              <input
                type="text"
                value={samplingPoint}
                onChange={(e) => setSamplingPoint(e.target.value)}
                placeholder="e.g. Central reservoir, Tap – School #3"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 font-semibold text-slate-800">Measurements</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {parameters.map((p) => {
              const pass = preview.passByKey[p.key];
              return (
                <div key={p.id}>
                  <label className="flex items-center justify-between text-sm font-medium text-slate-700">
                    <span>
                      {p.name}
                      {p.required && <span className="ml-0.5 text-red-500">*</span>}
                    </span>
                    <span className="text-xs font-normal text-slate-400">
                      {thresholdHint(p)}
                    </span>
                  </label>
                  <div className="relative mt-1">
                    <input
                      type="number"
                      step="any"
                      value={values[p.id] ?? ""}
                      onChange={(e) => setValue(p.id, e.target.value)}
                      className={`w-full rounded-lg border px-3 py-2 pr-16 outline-none focus:ring-2 ${
                        pass === false
                          ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                          : pass === true
                            ? "border-green-400 focus:border-green-500 focus:ring-green-200"
                            : "border-slate-300 focus:border-sky-500 focus:ring-sky-200"
                      }`}
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                      {p.unit}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <label className="block text-sm font-medium text-slate-700">
            Notes <span className="text-slate-400">(optional)</span>
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
          />
        </div>
      </div>

      {/* Right: live verdict + submit */}
      <div className="lg:col-span-1">
        <div className="sticky top-4 space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-800">Verdict</h2>
            <VerdictBadge verdict={preview.verdict} />
          </div>

          {preview.verdict === "SAFE" && (
            <p className="text-sm text-green-700">
              All required parameters are within safe limits.
            </p>
          )}

          {preview.missingRequired.length > 0 && (
            <p className="text-sm text-amber-700">
              Missing {preview.missingRequired.length} required parameter
              {preview.missingRequired.length > 1 ? "s" : ""}.
            </p>
          )}

          {preview.failures.length > 0 && (
            <div>
              <p className="text-sm font-medium text-red-700">Failing:</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-red-700">
                {preview.failures.map((f) => (
                  <li key={f.key}>{f.reason}</li>
                ))}
              </ul>
            </div>
          )}

          {preview.warnings.length > 0 && (
            <div>
              <p className="text-sm font-medium text-amber-700">Warnings (non-required):</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-amber-700">
                {preview.warnings.map((w) => (
                  <li key={w.key}>{w.reason}</li>
                ))}
              </ul>
            </div>
          )}

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-sky-600 px-4 py-2 font-semibold text-white hover:bg-sky-700 disabled:opacity-60"
          >
            {submitting ? "Saving…" : existing ? "Update reading" : "Save reading"}
          </button>
        </div>
      </div>
    </form>
  );
};

export default ReadingForm;
