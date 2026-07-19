import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireApiAdmin } from "@/lib/auth-helpers";
import { userUpdateSchema } from "@/lib/validation";

type Params = { params: Promise<{ id: string }> };

export const PUT = async (req: NextRequest, { params }: Params) => {
  const { error } = await requireApiAdmin();
  if (error) return error;

  const { id } = await params;
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = userUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const { name, email, password, role } = parsed.data;

  if (email && email !== existing.email) {
    const clash = await prisma.user.findUnique({ where: { email } });
    if (clash) return NextResponse.json({ error: "A user with that email already exists" }, { status: 409 });
  }

  const data: {
    name?: string;
    email?: string;
    role?: "ADMIN" | "LAB_TECH";
    passwordHash?: string;
  } = {};
  if (name !== undefined) data.name = name;
  if (email !== undefined) data.email = email;
  if (role !== undefined) data.role = role;
  if (password) data.passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.update({
    where: { id },
    data,
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
  return NextResponse.json({ user });
}

export const DELETE = async (_req: NextRequest, { params }: Params) => {
  const { user: currentUser, error } = await requireApiAdmin();
  if (error) return error;

  const { id } = await params;
  if (id === currentUser.id) {
    return NextResponse.json({ error: "You cannot delete your own account" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const count = await prisma.reading.count({ where: { createdById: id } });
  if (count > 0) {
    return NextResponse.json(
      { error: `User has entered ${count} reading(s) and cannot be deleted.` },
      { status: 409 },
    );
  }

  await prisma.user.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
