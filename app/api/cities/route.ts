import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireApiAdmin } from "@/lib/auth-helpers";
import { cityInputSchema } from "@/lib/validation";

// GET /api/cities  (any authenticated user — used by the data-entry form)
export const GET = async () => {
  const { error } = await requireApiUser();
  if (error) return error;

  const cities = await prisma.city.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json({ cities });
}

// POST /api/cities  (admin)
export const POST = async (req: NextRequest) => {
  const { error } = await requireApiAdmin();
  if (error) return error;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = cityInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const existing = await prisma.city.findUnique({ where: { name: parsed.data.name } });
  if (existing) {
    return NextResponse.json({ error: "A city with that name already exists" }, { status: 409 });
  }

  const city = await prisma.city.create({ data: parsed.data });
  return NextResponse.json({ city }, { status: 201 });
}
