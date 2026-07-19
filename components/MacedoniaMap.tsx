"use client";

import { useState, useRef } from "react";
import {
  MAP_WIDTH,
  MAP_HEIGHT,
  MACEDONIA_OUTLINE_PATH,
  projectPoint,
} from "@/lib/macedonia-map";
import { PUBLIC_STATUS_META, type PublicStatus } from "@/lib/city-status";

export type PublicCity = {
  id: string;
  name: string;
  latitude: number | null;
  longitude: number | null;
  status: PublicStatus;
  lastTested: string | null; // ISO date
};

// Larger cities get a permanent label to anchor the map geographically.
const MAJOR = new Set([
  "Skopje", "Bitola", "Kumanovo", "Prilep", "Tetovo",
  "Ohrid", "Shtip", "Strumica", "Gostivar", "Veles",
]);

const formatDate = (iso: string | null): string => {
  if (!iso) return "not yet tested";
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const MacedoniaMap = ({ cities }: { cities: PublicCity[] }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<{ city: PublicCity; x: number; y: number } | null>(null);

  const placed = cities.filter((c) => c.latitude !== null && c.longitude !== null);

  const onEnter = (city: PublicCity, e: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setHover({ city, x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        className="w-full h-auto"
        role="img"
        aria-label="Map of Macedonia showing drinking water status by city"
      >
        {/* Country outline */}
        <path
          d={MACEDONIA_OUTLINE_PATH}
          fill="#e0f2fe"
          stroke="#0369a1"
          strokeWidth={2}
          strokeLinejoin="round"
        />

        {placed.map((c) => {
          const { x, y } = projectPoint(c.longitude!, c.latitude!);
          const meta = PUBLIC_STATUS_META[c.status];
          const isHover = hover?.city.id === c.id;
          const isMajor = MAJOR.has(c.name);
          return (
            <g
              key={c.id}
              className="cursor-pointer"
              onMouseEnter={(e) => onEnter(c, e)}
              onMouseMove={(e) => onEnter(c, e)}
              onMouseLeave={() => setHover(null)}
            >
              {isHover && (
                <circle cx={x} cy={y} r={20} fill={meta.ring} opacity={0.25} />
              )}
              <circle
                cx={x}
                cy={y}
                r={isHover ? 13 : 9}
                fill={meta.color}
                stroke="#ffffff"
                strokeWidth={2.5}
              />
              {isMajor && (
                <text
                  x={x + 13}
                  y={y + 5}
                  fontSize={16}
                  fontWeight={600}
                  fill="#0f172a"
                  className="select-none"
                >
                  {c.name}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {hover && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg bg-slate-900 px-3 py-2 text-white shadow-lg"
          style={{ left: hover.x, top: hover.y - 12 }}
        >
          <div className="text-sm font-semibold">{hover.city.name}</div>
          <div
            className="text-xs font-bold"
            style={{ color: PUBLIC_STATUS_META[hover.city.status].ring }}
          >
            {hover.city.status === "GOOD" && "WATER GOOD ✓"}
            {hover.city.status === "NOT_GOOD" && "WATER NOT GOOD ✕"}
            {hover.city.status === "NO_DATA" && "NO DATA"}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-300">
            Last tested: {formatDate(hover.city.lastTested)}
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm">
        {(Object.keys(PUBLIC_STATUS_META) as PublicStatus[]).map((s) => (
          <span key={s} className="inline-flex items-center gap-2">
            <span
              className="inline-block h-3.5 w-3.5 rounded-full ring-2 ring-white"
              style={{ backgroundColor: PUBLIC_STATUS_META[s].color }}
            />
            <span className="text-slate-700">{PUBLIC_STATUS_META[s].label}</span>
          </span>
        ))}
      </div>
    </div>
  );
};

export default MacedoniaMap;
