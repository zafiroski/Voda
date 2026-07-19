// Server-side auth helpers for route handlers and server components.
import { NextResponse } from "next/server";
import { auth } from "@/auth";

export type SessionUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  role: "ADMIN" | "LAB_TECH";
};

export const getSessionUser = async (): Promise<SessionUser | null> => {
  const session = await auth();
  return (session?.user as SessionUser | undefined) ?? null;
};

/** For API routes: returns { user } or { error } (401). */
export const requireApiUser = async () => {
  const user = await getSessionUser();
  if (!user) {
    return {
      user: null,
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    } as const;
  }
  return { user, error: null } as const;
};

/** For API routes: returns { user } or { error } (401/403). */
export const requireApiAdmin = async () => {
  const { user, error } = await requireApiUser();
  if (error) return { user: null, error } as const;
  if (user.role !== "ADMIN") {
    return {
      user: null,
      error: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    } as const;
  }
  return { user, error: null } as const;
};
