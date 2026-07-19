import Link from "next/link";
import { getCityStatuses, toPublicStatus } from "@/lib/city-status";
import MacedoniaMap, { type PublicCity } from "@/components/MacedoniaMap";

export const dynamic = "force-dynamic";

const PublicHomePage = async () => {
  const statuses = await getCityStatuses();

  const cities: PublicCity[] = statuses.map((c) => ({
    id: c.id,
    name: c.name,
    latitude: c.latitude,
    longitude: c.longitude,
    status: toPublicStatus(c.verdict),
    lastTested: c.sampledAt ? c.sampledAt.toISOString() : null,
  }));

  const good = cities.filter((c) => c.status === "GOOD").length;
  const notGood = cities.filter((c) => c.status === "NOT_GOOD").length;
  const noData = cities.filter((c) => c.status === "NO_DATA").length;

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">💧</span>
            <div>
              <div className="text-xl font-bold tracking-tight text-sky-700">Voda</div>
              <div className="text-xs text-slate-500">Drinking water quality · Macedonia</div>
            </div>
          </div>
          <Link
            href="/login"
            className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
          >
            Lab login
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Is the water safe to drink in your city?
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-slate-600">
            Hover over your city on the map to see the latest drinking-water
            status, based on daily laboratory testing.
          </p>
        </div>

        {/* Summary counts */}
        <div className="mx-auto mt-8 grid max-w-2xl grid-cols-3 gap-4">
          <StatCard label="Good" value={good} color="text-green-700" bg="bg-green-50" />
          <StatCard label="Not good" value={notGood} color="text-red-700" bg="bg-red-50" />
          <StatCard label="No data" value={noData} color="text-slate-600" bg="bg-slate-100" />
        </div>

        {/* Map */}
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <MacedoniaMap cities={cities} />
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          Data entered by authorized laboratory staff. Status reflects the most
          recent tested sample per city.
        </p>
      </main>
    </div>
  );
};

export default PublicHomePage;

const StatCard = ({
  label,
  value,
  color,
  bg,
}: {
  label: string;
  value: number;
  color: string;
  bg: string;
}) => (
  <div className={`rounded-xl ${bg} p-4 text-center`}>
    <div className={`text-3xl font-bold ${color}`}>{value}</div>
    <div className="mt-1 text-sm font-medium text-slate-600">{label}</div>
  </div>
);
