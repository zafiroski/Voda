import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import type { Comparison, Verdict } from "@/lib/domain";
import VerdictBadge from "@/components/VerdictBadge";
import ParameterChart, { type ChartPoint } from "@/components/ParameterChart";

export const dynamic = "force-dynamic";

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> => {
  const { id } = await params;
  const city = await prisma.city.findUnique({ where: { id }, select: { name: true } });
  return { title: `${city?.name ?? "City"} · Voda` };
};

const shortDate = (d: Date) =>
  d.toLocaleDateString(undefined, { month: "short", day: "numeric" });

const longDate = (d: Date) =>
  d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });

const CityPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  const city = await prisma.city.findUnique({ where: { id } });
  if (!city) notFound();

  const [readingsAsc, parameters] = await Promise.all([
    prisma.reading.findMany({
      where: { cityId: id },
      orderBy: { sampledAt: "asc" },
      include: {
        createdBy: { select: { name: true } },
        values: { select: { parameterId: true, value: true, pass: true } },
      },
    }),
    prisma.parameter.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
  ]);

  const readingsDesc = [...readingsAsc].reverse();
  const latest = readingsDesc[0];

  // Build per-parameter chart series (only charted for range/max/min params).
  const chartable = parameters.filter((p) =>
    (["RANGE", "MAX", "MIN"] as Comparison[]).includes(p.comparison as Comparison),
  );
  const series = chartable
    .map((p) => {
      const data: ChartPoint[] = readingsAsc.map((r) => {
        const v = r.values.find((x) => x.parameterId === p.id);
        return { date: shortDate(r.sampledAt), value: v?.value ?? null };
      });
      const hasData = data.some((d) => d.value !== null);
      return { p, data, hasData };
    })
    .filter((s) => s.hasData);

  // Latest values keyed by parameter id.
  const latestValues = new Map(
    (latest?.values ?? []).map((v) => [v.parameterId, v]),
  );

  return (
    <div>
      <Link href="/dashboard" className="text-sm text-sky-600 hover:underline">
        ← Dashboard
      </Link>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-slate-900">{city.name}</h1>
          <VerdictBadge verdict={(latest?.verdict as Verdict) ?? null} />
        </div>
        <div className="text-sm text-slate-500">
          {latest ? `Last tested ${longDate(latest.sampledAt)}` : "No readings yet"}
        </div>
      </div>

      {!latest ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          No readings recorded for {city.name} yet.{" "}
          <Link href="/readings/new" className="text-sky-600 hover:underline">
            Add one
          </Link>
          .
        </div>
      ) : (
        <>
          {/* Latest sample */}
          <section className="mt-6">
            <h2 className="mb-2 font-semibold text-slate-800">Latest sample</h2>
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-2">Parameter</th>
                    <th className="px-4 py-2">Value</th>
                    <th className="px-4 py-2">Safe range</th>
                    <th className="px-4 py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {parameters.map((p) => {
                    const v = latestValues.get(p.id);
                    const hasVal = v && v.value !== null;
                    const range =
                      p.comparison === "MAX_ZERO"
                        ? "0"
                        : p.comparison === "MAX"
                          ? `≤ ${p.maxValue}`
                          : p.comparison === "MIN"
                            ? `≥ ${p.minValue}`
                            : p.comparison === "RANGE"
                              ? `${p.minValue}–${p.maxValue}`
                              : "—";
                    return (
                      <tr key={p.id}>
                        <td className="px-4 py-2 font-medium text-slate-800">{p.name}</td>
                        <td className="px-4 py-2 text-slate-700">
                          {hasVal ? `${v!.value} ${p.unit}` : "—"}
                        </td>
                        <td className="px-4 py-2 text-slate-500">{range}</td>
                        <td className="px-4 py-2">
                          {v?.pass === true && <span className="text-green-600">✓ Pass</span>}
                          {v?.pass === false && <span className="text-red-600">✕ Fail</span>}
                          {(v?.pass === null || v === undefined) && (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {latest.notes && (
              <p className="mt-2 text-sm text-slate-500">
                <span className="font-medium">Notes:</span> {latest.notes}
              </p>
            )}
          </section>

          {/* Trends */}
          {series.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-2 font-semibold text-slate-800">Trends</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {series.map(({ p, data }) => (
                  <ParameterChart
                    key={p.id}
                    title={p.name}
                    unit={p.unit}
                    data={data}
                    min={p.comparison === "RANGE" || p.comparison === "MIN" ? p.minValue : null}
                    max={p.comparison === "RANGE" || p.comparison === "MAX" ? p.maxValue : null}
                  />
                ))}
              </div>
            </section>
          )}

          {/* History */}
          <section className="mt-8">
            <h2 className="mb-2 font-semibold text-slate-800">History</h2>
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-2">Date</th>
                    <th className="px-4 py-2">Verdict</th>
                    <th className="px-4 py-2">Entered by</th>
                    <th className="px-4 py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {readingsDesc.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="px-4 py-2 text-slate-700">{longDate(r.sampledAt)}</td>
                      <td className="px-4 py-2">
                        <VerdictBadge verdict={r.verdict as Verdict} />
                      </td>
                      <td className="px-4 py-2 text-slate-600">{r.createdBy.name}</td>
                      <td className="px-4 py-2 text-right">
                        <Link
                          href={`/readings/${r.id}/edit`}
                          className="text-sky-600 hover:underline"
                        >
                          Edit
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default CityPage;
