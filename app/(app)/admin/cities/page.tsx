import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth-helpers";
import AdminCities, { type CityRow } from "@/components/admin/AdminCities";

export const metadata: Metadata = { title: "Manage cities · Voda" };
export const dynamic = "force-dynamic";

const AdminCitiesPage = async () => {
  const user = await getSessionUser();
  if (user?.role !== "ADMIN") redirect("/dashboard");

  const cities = await prisma.city.findMany({ orderBy: { name: "asc" } });
  const rows: CityRow[] = cities.map((c) => ({
    id: c.id,
    name: c.name,
    region: c.region,
    latitude: c.latitude,
    longitude: c.longitude,
    active: c.active,
  }));

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold text-slate-900">Cities</h1>
      <p className="mb-6 text-sm text-slate-500">
        Add or edit cities. Coordinates place the pin on the public map.
      </p>
      <AdminCities initial={rows} />
    </div>
  );
};

export default AdminCitiesPage;
