import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireApiAdmin } from "@/lib/auth-helpers";
import { parameterInputSchema } from "@/lib/validation";

// GET /api/parameters  (any authenticated user — used by the data-entry form)
export const GET = async () => {
  const { error } = await requireApiUser();
  if (error) return error;

  const parameters = await prisma.parameter.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  return NextResponse.json({ parameters });
}

// POST /api/parameters  (admin)
export const POST = async (req: NextRequest) => {
  const { error } = await requireApiAdmin();
  if (error) return error;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = parameterInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const existing = await prisma.parameter.findUnique({ where: { key: parsed.data.key } });
  if (existing) {
    return NextResponse.json({ error: "A parameter with that key already exists" }, { status: 409 });
  }

  const parameter = await prisma.parameter.create({ data: parsed.data });
  return NextResponse.json({ parameter }, { status: 201 });
}
