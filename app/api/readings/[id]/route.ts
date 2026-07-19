import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth-helpers";
import { readingInputSchema } from "@/lib/validation";
import { saveReading } from "@/lib/readings";

type Params = { params: Promise<{ id: string }> };

export const GET = async (_req: NextRequest, { params }: Params) => {
  const { error } = await requireApiUser();
  if (error) return error;

  const { id } = await params;
  const reading = await prisma.reading.findUnique({
    where: { id },
    include: {
      city: { select: { id: true, name: true } },
      createdBy: { select: { id: true, name: true } },
      values: {
        include: { parameter: { select: { id: true, key: true, name: true, unit: true } } },
      },
    },
  });

  if (!reading) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ reading });
}

export const PUT = async (req: NextRequest, { params }: Params) => {
  const { user, error } = await requireApiUser();
  if (error) return error;

  const { id } = await params;
  const existing = await prisma.reading.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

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

  const reading = await saveReading(parsed.data, user.id, id);
  if (!reading) return NextResponse.json({ error: "City not found" }, { status: 400 });

  return NextResponse.json({ reading });
}

export const DELETE = async (_req: NextRequest, { params }: Params) => {
  const { error } = await requireApiUser();
  if (error) return error;

  const { id } = await params;
  const existing = await prisma.reading.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.reading.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
