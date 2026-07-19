import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import type { Verdict } from "@/lib/domain";
import ReadingsTable, { type ReadingRow } from "@/components/ReadingsTable";

export const metadata: Metadata = { title: "Readings · Voda" };
export const dynamic = "force-dynamic";

const ReadingsPage = async () => {
  const readings = await prisma.reading.findMany({
    orderBy: [{ sampledAt: "desc" }, { createdAt: "desc" }],
    take: 500,
    select: {
      id: true,
      cityId: true,
      sampledAt: true,
      verdict: true,
      city: { select: { name: true } },
      createdBy: { select: { name: true } },
    },
  });

  const rows: ReadingRow[] = readings.map((r) => ({
    id: r.id,
    cityId: r.cityId,
    cityName: r.city.name,
    sampledAt: r.sampledAt.toISOString(),
    verdict: r.verdict as Verdict,
    createdByName: r.createdBy.name,
  }));

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Readings</h1>
          <p className="text-sm text-slate-500">
            {rows.length} most recent sample{rows.length === 1 ? "" : "s"}.
          </p>
        </div>
        <Link
          href="/readings/new"
          className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
        >
          + New reading
        </Link>
      </div>
      <ReadingsTable readings={rows} />
    </div>
  );
};

export default ReadingsPage;
