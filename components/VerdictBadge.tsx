import type { Verdict } from "@/lib/domain";

const STYLES: Record<Verdict | "NONE", { label: string; className: string }> = {
  SAFE: { label: "Safe", className: "bg-green-100 text-green-800 ring-green-600/20" },
  UNSAFE: { label: "Unsafe", className: "bg-red-100 text-red-800 ring-red-600/20" },
  INCOMPLETE: { label: "Incomplete", className: "bg-amber-100 text-amber-800 ring-amber-600/20" },
  NONE: { label: "No data", className: "bg-slate-100 text-slate-600 ring-slate-500/20" },
};

const VerdictBadge = ({ verdict }: { verdict: Verdict | null }) => {
  const s = STYLES[verdict ?? "NONE"];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${s.className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {s.label}
    </span>
  );
};

export default VerdictBadge;
