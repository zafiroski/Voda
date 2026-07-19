import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth-helpers";
import { readingsToCsv, type ExportReading } from "@/lib/export";

// GET /api/export?cityId=&from=&to=  -> text/csv download
export const GET = async (req: NextRequest) => {
  const { error } = await requireApiUser();
  if (error) return error;

  const sp = req.nextUrl.searchParams;
  const cityId = sp.get("cityId") ?? undefined;
  const from = sp.get("from");
  const to = sp.get("to");

  const sampledAt: { gte?: Date; lte?: Date } = {};
  if (from && !Number.isNaN(Date.parse(from))) sampledAt.gte = new Date(from);
  if (to && !Number.isNaN(Date.parse(to))) sampledAt.lte = new Date(to);

  const parameters = await prisma.parameter.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { key: true, name: true, unit: true },
  });

  const readings = await prisma.reading.findMany({
    where: {
      ...(cityId ? { cityId } : {}),
      ...(sampledAt.gte || sampledAt.lte ? { sampledAt } : {}),
    },
    orderBy: [{ sampledAt: "desc" }, { createdAt: "desc" }],
    include: {
      city: { select: { name: true } },
      createdBy: { select: { name: true } },
      values: { include: { parameter: { select: { key: true } } } },
    },
  });

  const rows: ExportReading[] = readings.map((r) => {
    const values: Record<string, number | null> = {};
    for (const v of r.values) values[v.parameter.key] = v.value;
    return {
      city: r.city.name,
      sampledAt: r.sampledAt,
      createdBy: r.createdBy.name,
      verdict: r.verdict,
      samplingPoint: r.samplingPoint,
      notes: r.notes,
      values,
    };
  });

  const csv = readingsToCsv(rows, parameters);
  const today = new Date().toISOString().slice(0, 10);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="water-readings-${today}.csv"`,
    },
  });
}
