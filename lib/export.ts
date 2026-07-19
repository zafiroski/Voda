// CSV generation for reading exports. Pure string building — no I/O.

export type ExportParameter = { key: string; name: string; unit: string };

export type ExportReading = {
  city: string;
  sampledAt: Date | string;
  createdBy: string;
  verdict: string;
  samplingPoint?: string | null;
  notes?: string | null;
  values: Record<string, number | null | undefined>; // keyed by parameter key
};

const escapeCsv = (field: string): string => {
  if (/[",\n\r]/.test(field)) {
    return `"${field.replace(/"/g, '""')}"`;
  }
  return field;
};

const formatDate = (d: Date | string): string => {
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toISOString().slice(0, 10); // YYYY-MM-DD
};

export const readingsToCsv = (
  readings: ExportReading[],
  parameters: ExportParameter[],
): string => {
  const header = [
    "City",
    "Sampled",
    "Verdict",
    "Sampling point",
    "Entered by",
    ...parameters.map((p) => `${p.name} (${p.unit})`),
    "Notes",
  ];

  const rows = readings.map((r) => {
    const base = [
      r.city,
      formatDate(r.sampledAt),
      r.verdict,
      r.samplingPoint ?? "",
      r.createdBy,
    ];
    const paramCells = parameters.map((p) => {
      const v = r.values[p.key];
      return v === null || v === undefined ? "" : String(v);
    });
    return [...base, ...paramCells, r.notes ?? ""];
  });

  return [header, ...rows]
    .map((cols) => cols.map((c) => escapeCsv(String(c))).join(","))
    .join("\r\n");
};
