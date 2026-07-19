import Link from "next/link";
import type { Metadata } from "next";
import { getCityStatuses } from "@/lib/city-status";
import VerdictBadge from "@/components/VerdictBadge";

export const metadata: Metadata = { title: "Dashboard · Voda" };
export const dynamic = "force-dynamic";

const formatDate = (d: Date | null) =>
  d
    ? d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })
    : "—";

const DashboardPage = async () => {
  const cities = await getCityStatuses();

  const safe = cities.filter((c) => c.verdict === "SAFE").length;
  const unsafe = cities.filter((c) => c.verdict === "UNSAFE").length;
  const other = cities.length - safe - unsafe;

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">City dashboard</h1>
          <p className="text-sm text-slate-500">
            Latest tested water status for each city.
          </p>
        </div>
        <Link
          href="/readings/new"
          className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
        >
          + New reading
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-4">
        <Summary label="Safe" value={safe} className="text-green-700" />
        <Summary label="Unsafe" value={unsafe} className="text-red-700" />
        <Summary label="Incomplete / no data" value={other} className="text-slate-600" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cities.map((c) => (
          <Link
            key={c.id}
            href={`/cities/${c.id}`}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-sky-300 hover:shadow"
          >
            <div>
              <div className="font-semibold text-slate-900">{c.name}</div>
              <div className="text-xs text-slate-400">
                Last tested: {formatDate(c.sampledAt)}
              </div>
            </div>
            <VerdictBadge verdict={c.verdict} />
          </Link>
        ))}
      </div>
    </div>
  );
};

export default DashboardPage;

const Summary = ({
  label,
  value,
  className,
}: {
  label: string;
  value: number;
  className: string;
}) => (
  <div className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm">
    <div className={`text-3xl font-bold ${className}`}>{value}</div>
    <div className="mt-1 text-sm text-slate-500">{label}</div>
  </div>
);
