// Latest water status per city — shared by the public map and lab dashboard.
import { prisma } from "./prisma";
import type { Verdict } from "./domain";

export type CityStatus = {
  id: string;
  name: string;
  latitude: number | null;
  longitude: number | null;
  verdict: Verdict | null;
  sampledAt: Date | null;
};

export const getCityStatuses = async (): Promise<CityStatus[]> => {
  const cities = await prisma.city.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    include: {
      readings: {
        orderBy: { sampledAt: "desc" },
        take: 1,
        select: { verdict: true, sampledAt: true },
      },
    },
  });

  return cities.map((c) => ({
    id: c.id,
    name: c.name,
    latitude: c.latitude,
    longitude: c.longitude,
    verdict: (c.readings[0]?.verdict as Verdict | undefined) ?? null,
    sampledAt: c.readings[0]?.sampledAt ?? null,
  }));
};

export type PublicStatus = "GOOD" | "NOT_GOOD" | "NO_DATA";

/** Map an internal verdict to the simplified public-facing status. */
export const toPublicStatus = (v: Verdict | null): PublicStatus => {
  if (v === "SAFE") return "GOOD";
  if (v === "UNSAFE") return "NOT_GOOD";
  return "NO_DATA"; // INCOMPLETE or no readings yet
};

export const PUBLIC_STATUS_META: Record<
  PublicStatus,
  { label: string; color: string; ring: string }
> = {
  GOOD: { label: "Water is GOOD", color: "#16a34a", ring: "#22c55e" },
  NOT_GOOD: { label: "Water is NOT good", color: "#dc2626", ring: "#ef4444" },
  NO_DATA: { label: "No data yet", color: "#9ca3af", ring: "#d1d5db" },
};
