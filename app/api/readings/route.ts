import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth-helpers";
import { readingInputSchema } from "@/lib/validation";
import { saveReading } from "@/lib/readings";

// GET /api/readings?cityId=&verdict=&from=&to=&limit=
export const GET = async (req: NextRequest) => {
  const { error } = await requireApiUser();
  if (error) return error;

  const sp = req.nextUrl.searchParams;
  const cityId = sp.get("cityId") ?? undefined;
  const verdict = sp.get("verdict") ?? undefined;
  const from = sp.get("from");
  const to = sp.get("to");
  const limit = Math.min(Number(sp.get("limit")) || 500, 2000);

  const sampledAt: { gte?: Date; lte?: Date } = {};
  if (from && !Number.isNaN(Date.parse(from))) sampledAt.gte = new Date(from);
  if (to && !Number.isNaN(Date.parse(to))) sampledAt.lte = new Date(to);

  const readings = await prisma.reading.findMany({
    where: {
      ...(cityId ? { cityId } : {}),
      ...(verdict ? { verdict } : {}),
      ...(sampledAt.gte || sampledAt.lte ? { sampledAt } : {}),
    },
    orderBy: [{ sampledAt: "desc" }, { createdAt: "desc" }],
    take: limit,
    include: {
      city: { select: { id: true, name: true } },
      createdBy: { select: { id: true, name: true } },
      values: {
        include: { parameter: { select: { id: true, key: true, name: true, unit: true } } },
      },
    },
  });

  return NextResponse.json({ readings });
}

// POST /api/readings
export const POST = async (req: NextRequest) => {
  const { user, error } = await requireApiUser();
  if (error) return error;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = readingInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  if (Number.isNaN(Date.parse(parsed.data.sampledAt))) {
    return NextResponse.json({ error: "Invalid sampledAt date" }, { status: 400 });
  }

  const reading = await saveReading(parsed.data, user.id);
  if (!reading) {
    return NextResponse.json({ error: "City not found" }, { status: 400 });
  }

  return NextResponse.json({ reading }, { status: 201 });
}
