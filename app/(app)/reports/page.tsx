import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import type { Verdict } from "@/lib/domain";
import VerdictBadge from "@/components/VerdictBadge";
import PrintButton from "@/components/PrintButton";

export const metadata: Metadata = { title: "Reports · Voda" };
export const dynamic = "force-dynamic";

const longDate = (d: Date) =>
  d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });

type Search = { cityId?: string; from?: string; to?: string };

const ReportsPage = async ({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) => {
  const sp = await searchParams;
  const cityId = sp.cityId || "";
  const from = sp.from || "";
  const to = sp.to || "";

  const sampledAt: { gte?: Date; lte?: Date } = {};
  if (from && !Number.isNaN(Date.parse(from))) sampledAt.gte = new Date(from);
  if (to && !Number.isNaN(Date.parse(to))) sampledAt.lte = new Date(to);

  const [cities, parameters, readings] = await Promise.all([
    prisma.city.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.parameter.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, key: true, name: true, unit: true },
    }),
    prisma.reading.findMany({
      where: {
        ...(cityId ? { cityId } : {}),
        ...(sampledAt.gte || sampledAt.lte ? { sampledAt } : {}),
      },
      orderBy: [{ sampledAt: "desc" }, { createdAt: "desc" }],
      take: 1000,
      include: {
        city: { select: { name: true } },
        createdBy: { select: { name: true } },
        values: { select: { parameterId: true, value: true } },
      },
    }),
  ]);

  const exportQuery = new URLSearchParams();
  if (cityId) exportQuery.set("cityId", cityId);
  if (from) exportQuery.set("from", from);
  if (to) exportQuery.set("to", to);
  const exportHref = `/api/export${exportQuery.toString() ? `?${exportQuery}` : ""}`;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reports</h1>
          <p className="text-sm text-slate-500">
            Export or print water quality records.
          </p>
        </div>
        <div className="flex gap-2 no-print">
          <a
            href={exportHref}
            className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
          >
            Download CSV
          </a>
          <PrintButton />
        </div>
      </div>

      {/* Filters */}
      <form
        method="get"
        className="mb-6 flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm no-print"
      >
        <div>
          <label className="block text-xs font-medium text-slate-600">City</label>
          <select
            name="cityId"
            defaultValue={cityId}
            className="mt-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">All cities</option>
            {cities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600">From</label>
          <input
            type="date"
            name="from"
            defaultValue={from}
            className="mt-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600">To</label>
          <input
            type="date"
            name="to"
            defaultValue={to}
            className="mt-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
        >
          Apply
        </button>
      </form>

      {/* Printable header */}
      <div className="mb-3 hidden print:block">
        <h2 className="text-lg font-bold">Voda — Drinking Water Report</h2>
        <p className="text-sm text-slate-600">
          {cityId ? cities.find((c) => c.id === cityId)?.name : "All cities"}
          {from || to ? ` · ${from || "…"} to ${to || "…"}` : ""} · {readings.length} records
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-3 py-2">City</th>
              <th className="px-3 py-2">Date</th>
              <th className="px-3 py-2">Verdict</th>
              {parameters.map((p) => (
                <th key={p.id} className="px-3 py-2 whitespace-nowrap">
                  {p.name}
                </th>
              ))}
              <th className="px-3 py-2">By</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {readings.map((r) => {
              const byParam = new Map(r.values.map((v) => [v.parameterId, v.value]));
              return (
                <tr key={r.id}>
                  <td className="px-3 py-2 font-medium text-slate-800">{r.city.name}</td>
                  <td className="px-3 py-2 text-slate-600 whitespace-nowrap">
                    {longDate(r.sampledAt)}
                  </td>
                  <td className="px-3 py-2">
                    <VerdictBadge verdict={r.verdict as Verdict} />
                  </td>
                  {parameters.map((p) => {
                    const v = byParam.get(p.id);
                    return (
                      <td key={p.id} className="px-3 py-2 text-slate-700">
                        {v === undefined || v === null ? "—" : v}
                      </td>
                    );
                  })}
                  <td className="px-3 py-2 text-slate-600 whitespace-nowrap">
                    {r.createdBy.name}
                  </td>
                </tr>
              );
            })}
            {readings.length === 0 && (
              <tr>
                <td colSpan={parameters.length + 4} className="px-3 py-8 text-center text-slate-400">
                  No readings match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ReportsPage;
