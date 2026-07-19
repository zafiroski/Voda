import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAdmin } from "@/lib/auth-helpers";
import { cityInputSchema } from "@/lib/validation";

type Params = { params: Promise<{ id: string }> };

export const PUT = async (req: NextRequest, { params }: Params) => {
  const { error } = await requireApiAdmin();
  if (error) return error;

  const { id } = await params;
  const existing = await prisma.city.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = cityInputSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  if (parsed.data.name && parsed.data.name !== existing.name) {
    const clash = await prisma.city.findUnique({ where: { name: parsed.data.name } });
    if (clash) return NextResponse.json({ error: "A city with that name already exists" }, { status: 409 });
  }

  const city = await prisma.city.update({ where: { id }, data: parsed.data });
  return NextResponse.json({ city });
}

export const DELETE = async (_req: NextRequest, { params }: Params) => {
  const { error } = await requireApiAdmin();
  if (error) return error;

  const { id } = await params;
  const count = await prisma.reading.count({ where: { cityId: id } });
  if (count > 0) {
    return NextResponse.json(
      { error: `City has ${count} reading(s). Deactivate it instead of deleting.` },
      { status: 409 },
    );
  }

  await prisma.city.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
