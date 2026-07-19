import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth-helpers";
import type { Role } from "@/lib/domain";
import AdminUsers, { type UserRow } from "@/components/admin/AdminUsers";

export const metadata: Metadata = { title: "Manage users · Voda" };
export const dynamic = "force-dynamic";

const AdminUsersPage = async () => {
  const currentUser = await getSessionUser();
  if (currentUser?.role !== "ADMIN") redirect("/dashboard");

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
  const rows: UserRow[] = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role as Role,
    createdAt: u.createdAt.toISOString(),
  }));

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold text-slate-900">Users</h1>
      <p className="mb-6 text-sm text-slate-500">
        Manage laboratory staff accounts and roles.
      </p>
      <AdminUsers initial={rows} currentUserId={currentUser.id} />
    </div>
  );
};

export default AdminUsersPage;
