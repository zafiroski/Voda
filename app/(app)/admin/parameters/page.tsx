import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth-helpers";
import type { Comparison } from "@/lib/domain";
import AdminParameters, { type ParamRow } from "@/components/admin/AdminParameters";

export const metadata: Metadata = { title: "Manage parameters · Voda" };
export const dynamic = "force-dynamic";

const AdminParametersPage = async () => {
  const user = await getSessionUser();
  if (user?.role !== "ADMIN") redirect("/dashboard");

  const params = await prisma.parameter.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  const rows: ParamRow[] = params.map((p) => ({
    id: p.id,
    key: p.key,
    name: p.name,
    unit: p.unit,
    minValue: p.minValue,
    maxValue: p.maxValue,
    comparison: p.comparison as Comparison,
    required: p.required,
    sortOrder: p.sortOrder,
    active: p.active,
  }));

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold text-slate-900">Parameters</h1>
      <p className="mb-6 text-sm text-slate-500">
        Configure the tested parameters and their safe-range thresholds.
      </p>
      <AdminParameters initial={rows} />
    </div>
  );
};

export default AdminParametersPage;
