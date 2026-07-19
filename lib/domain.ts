// Shared domain constants, types, and the standard drinking-water parameter set.
// Pure module — no database or framework imports, safe to use anywhere.

export const ROLES = ["ADMIN", "LAB_TECH"] as const;
export type Role = (typeof ROLES)[number];

// How a measured value is compared against thresholds.
//   RANGE     -> minValue <= v <= maxValue
//   MAX       -> v <= maxValue
//   MIN       -> v >= minValue
//   MAX_ZERO  -> v == 0 (microbiology: must be absent)
//   INFO      -> informational only, always passes
export const COMPARISONS = ["RANGE", "MAX", "MIN", "MAX_ZERO", "INFO"] as const;
export type Comparison = (typeof COMPARISONS)[number];

export const VERDICTS = ["SAFE", "UNSAFE", "INCOMPLETE"] as const;
export type Verdict = (typeof VERDICTS)[number];

export const isRole = (v: unknown): v is Role =>
  typeof v === "string" && (ROLES as readonly string[]).includes(v);

export type ParameterSeed = {
  key: string;
  name: string;
  unit: string;
  minValue: number | null;
  maxValue: number | null;
  comparison: Comparison;
  required: boolean;
  sortOrder: number;
};

// Standard set aligned with the EU Drinking Water Directive (2020/2184) / WHO
// guidelines. Thresholds are editable per-parameter in the admin UI, so the lab
// can align them to the exact North Macedonian rulebook later.
export const STANDARD_PARAMETERS: ParameterSeed[] = [
  { key: "ecoli", name: "E. coli", unit: "CFU/100mL", minValue: null, maxValue: 0, comparison: "MAX_ZERO", required: true, sortOrder: 10 },
  { key: "coliforms", name: "Coliform bacteria", unit: "CFU/100mL", minValue: null, maxValue: 0, comparison: "MAX_ZERO", required: true, sortOrder: 20 },
  { key: "ph", name: "pH", unit: "pH", minValue: 6.5, maxValue: 9.5, comparison: "RANGE", required: true, sortOrder: 30 },
  { key: "turbidity", name: "Turbidity", unit: "NTU", minValue: null, maxValue: 4, comparison: "MAX", required: true, sortOrder: 40 },
  { key: "chlorine", name: "Free residual chlorine", unit: "mg/L", minValue: 0.2, maxValue: 0.5, comparison: "RANGE", required: true, sortOrder: 50 },
  { key: "nitrate", name: "Nitrate (NO₃)", unit: "mg/L", minValue: null, maxValue: 50, comparison: "MAX", required: true, sortOrder: 60 },
  { key: "nitrite", name: "Nitrite (NO₂)", unit: "mg/L", minValue: null, maxValue: 0.5, comparison: "MAX", required: true, sortOrder: 70 },
  { key: "ammonium", name: "Ammonium (NH₄)", unit: "mg/L", minValue: null, maxValue: 0.5, comparison: "MAX", required: false, sortOrder: 80 },
  { key: "conductivity", name: "Electrical conductivity", unit: "µS/cm", minValue: null, maxValue: 2500, comparison: "MAX", required: false, sortOrder: 90 },
  { key: "iron", name: "Iron", unit: "µg/L", minValue: null, maxValue: 200, comparison: "MAX", required: false, sortOrder: 100 },
  { key: "manganese", name: "Manganese", unit: "µg/L", minValue: null, maxValue: 50, comparison: "MAX", required: false, sortOrder: 110 },
  { key: "temperature", name: "Temperature", unit: "°C", minValue: null, maxValue: null, comparison: "INFO", required: false, sortOrder: 120 },
];

// Macedonia municipalities to seed, with approximate WGS84 coordinates
// used to place pins on the public map. Extendable via the admin UI.
export type CitySeed = { name: string; latitude: number; longitude: number };

export const MACEDONIA_CITIES: CitySeed[] = [
  { name: "Skopje", latitude: 41.997, longitude: 21.428 },
  { name: "Bitola", latitude: 41.031, longitude: 21.335 },
  { name: "Kumanovo", latitude: 42.132, longitude: 21.714 },
  { name: "Prilep", latitude: 41.345, longitude: 21.553 },
  { name: "Tetovo", latitude: 42.010, longitude: 20.971 },
  { name: "Veles", latitude: 41.716, longitude: 21.775 },
  { name: "Shtip", latitude: 41.746, longitude: 22.195 },
  { name: "Ohrid", latitude: 41.117, longitude: 20.802 },
  { name: "Gostivar", latitude: 41.796, longitude: 20.909 },
  { name: "Strumica", latitude: 41.437, longitude: 22.643 },
  { name: "Kavadarci", latitude: 41.433, longitude: 22.012 },
  { name: "Kochani", latitude: 41.916, longitude: 22.412 },
  { name: "Kichevo", latitude: 41.513, longitude: 20.958 },
  { name: "Struga", latitude: 41.178, longitude: 20.678 },
  { name: "Radovish", latitude: 41.638, longitude: 22.464 },
  { name: "Gevgelija", latitude: 41.140, longitude: 22.502 },
  { name: "Debar", latitude: 41.524, longitude: 20.527 },
  { name: "Kriva Palanka", latitude: 42.202, longitude: 22.331 },
  { name: "Sveti Nikole", latitude: 41.866, longitude: 21.942 },
  { name: "Negotino", latitude: 41.484, longitude: 22.089 },
  { name: "Berovo", latitude: 41.707, longitude: 22.857 },
  { name: "Delchevo", latitude: 41.966, longitude: 22.775 },
  { name: "Vinica", latitude: 41.883, longitude: 22.509 },
  { name: "Resen", latitude: 41.089, longitude: 21.012 },
  { name: "Probishtip", latitude: 41.996, longitude: 22.178 },
  { name: "Kratovo", latitude: 42.078, longitude: 22.180 },
  { name: "Krushevo", latitude: 41.369, longitude: 21.247 },
  { name: "Valandovo", latitude: 41.317, longitude: 22.561 },
  { name: "Bogdanci", latitude: 41.203, longitude: 22.573 },
  { name: "Demir Kapija", latitude: 41.411, longitude: 22.244 },
  { name: "Pehchevo", latitude: 41.762, longitude: 22.891 },
  { name: "Makedonski Brod", latitude: 41.513, longitude: 21.216 },
];
