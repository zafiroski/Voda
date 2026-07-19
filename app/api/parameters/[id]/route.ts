import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAdmin } from "@/lib/auth-helpers";
import { parameterUpdateSchema } from "@/lib/validation";

type Params = { params: Promise<{ id: string }> };

export const PUT = async (req: NextRequest, { params }: Params) => {
  const { error } = await requireApiAdmin();
  if (error) return error;

  const { id } = await params;
  const existing = await prisma.parameter.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = parameterUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const parameter = await prisma.parameter.update({ where: { id }, data: parsed.data });
  return NextResponse.json({ parameter });
}

export const DELETE = async (_req: NextRequest, { params }: Params) => {
  const { error } = await requireApiAdmin();
  if (error) return error;

  const { id } = await params;
  const count = await prisma.value.count({ where: { parameterId: id } });
  if (count > 0) {
    return NextResponse.json(
      { error: `Parameter is used in ${count} reading value(s). Deactivate it instead of deleting.` },
      { status: 409 },
    );
  }

  await prisma.parameter.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
