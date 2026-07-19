"use client";

import { useState } from "react";
import Link from "next/link";
import VerdictBadge from "@/components/VerdictBadge";
import type { Verdict } from "@/lib/domain";

export type ReadingRow = {
  id: string;
  cityId: string;
  cityName: string;
  sampledAt: string; // ISO
  verdict: Verdict;
  createdByName: string;
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

const ReadingsTable = ({ readings }: { readings: ReadingRow[] }) => {
  const [rows, setRows] = useState(readings);
  const [busy, setBusy] = useState<string | null>(null);

  const onDelete = async (id: string) => {
    if (!confirm("Delete this reading? This cannot be undone.")) return;
    setBusy(id);
    const res = await fetch(`/api/readings/${id}`, { method: "DELETE" });
    setBusy(null);
    if (res.ok) {
      setRows((prev) => prev.filter((r) => r.id !== id));
    } else {
      const data = await res.json().catch(() => ({}));
      alert(data.error ?? "Failed to delete reading.");
    }
  };

  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
        No readings yet.{" "}
        <Link href="/readings/new" className="text-sky-600 hover:underline">
          Add the first one
        </Link>
        .
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3">City</th>
            <th className="px-4 py-3">Sampled</th>
            <th className="px-4 py-3">Verdict</th>
            <th className="px-4 py-3">Entered by</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((r) => (
            <tr key={r.id} className="hover:bg-slate-50">
              <td className="px-4 py-3 font-medium text-slate-900">
                <Link href={`/cities/${r.cityId}`} className="hover:text-sky-600">
                  {r.cityName}
                </Link>
              </td>
              <td className="px-4 py-3 text-slate-600">{formatDate(r.sampledAt)}</td>
              <td className="px-4 py-3">
                <VerdictBadge verdict={r.verdict} />
              </td>
              <td className="px-4 py-3 text-slate-600">{r.createdByName}</td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-3">
                  <Link
                    href={`/readings/${r.id}/edit`}
                    className="text-sky-600 hover:underline"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => onDelete(r.id)}
                    disabled={busy === r.id}
                    className="text-red-600 hover:underline disabled:opacity-50"
                  >
                    {busy === r.id ? "Deleting…" : "Delete"}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ReadingsTable;
