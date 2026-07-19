"use client";

import { useState } from "react";

export type CityRow = {
  id: string;
  name: string;
  region: string | null;
  latitude: number | null;
  longitude: number | null;
  active: boolean;
};

const numOrNull = (s: string) => (s.trim() === "" ? null : Number(s));

const AdminCities = ({ initial }: { initial: CityRow[] }) => {
  const [cities, setCities] = useState(initial);
  const [error, setError] = useState<string | null>(null);

  // add form
  const [name, setName] = useState("");
  const [region, setRegion] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [adding, setAdding] = useState(false);

  const [editId, setEditId] = useState<string | null>(null);
  const [draft, setDraft] = useState<CityRow | null>(null);

  const add = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setError(null);
    setAdding(true);
    const res = await fetch("/api/cities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        region: region.trim() || null,
        latitude: numOrNull(lat),
        longitude: numOrNull(lng),
      }),
    });
    setAdding(false);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return setError(data.error ?? "Failed to add city.");
    setCities((prev) => [...prev, data.city].sort((a, b) => a.name.localeCompare(b.name)));
    setName(""); setRegion(""); setLat(""); setLng("");
  };

  const save = async () => {
    if (!draft) return;
    setError(null);
    const res = await fetch(`/api/cities/${draft.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: draft.name,
        region: draft.region,
        latitude: draft.latitude,
        longitude: draft.longitude,
        active: draft.active,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return setError(data.error ?? "Failed to save.");
    setCities((prev) => prev.map((c) => (c.id === draft.id ? data.city : c)));
    setEditId(null); setDraft(null);
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this city?")) return;
    setError(null);
    const res = await fetch(`/api/cities/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return setError(data.error ?? "Failed to delete.");
    }
    setCities((prev) => prev.filter((c) => c.id !== id));
  };

  const startEdit = (c: CityRow) => {
    setEditId(c.id);
    setDraft({ ...c });
  };

  return (
    <div>
      {error && (
        <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      <form onSubmit={add} className="mb-6 flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <Field label="Name" required>
          <input value={name} onChange={(e) => setName(e.target.value)} required className="input" />
        </Field>
        <Field label="Region">
          <input value={region} onChange={(e) => setRegion(e.target.value)} className="input" />
        </Field>
        <Field label="Latitude">
          <input type="number" step="any" value={lat} onChange={(e) => setLat(e.target.value)} className="input w-28" />
        </Field>
        <Field label="Longitude">
          <input type="number" step="any" value={lng} onChange={(e) => setLng(e.target.value)} className="input w-28" />
        </Field>
        <button type="submit" disabled={adding} className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-60">
          {adding ? "Adding…" : "Add city"}
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-2">Name</th>
              <th className="px-4 py-2">Region</th>
              <th className="px-4 py-2">Lat</th>
              <th className="px-4 py-2">Lng</th>
              <th className="px-4 py-2">Active</th>
              <th className="px-4 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {cities.map((c) =>
              editId === c.id && draft ? (
                <tr key={c.id} className="bg-sky-50/40">
                  <td className="px-4 py-2">
                    <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className="input" />
                  </td>
                  <td className="px-4 py-2">
                    <input value={draft.region ?? ""} onChange={(e) => setDraft({ ...draft, region: e.target.value || null })} className="input" />
                  </td>
                  <td className="px-4 py-2">
                    <input type="number" step="any" value={draft.latitude ?? ""} onChange={(e) => setDraft({ ...draft, latitude: numOrNull(e.target.value) })} className="input w-24" />
                  </td>
                  <td className="px-4 py-2">
                    <input type="number" step="any" value={draft.longitude ?? ""} onChange={(e) => setDraft({ ...draft, longitude: numOrNull(e.target.value) })} className="input w-24" />
                  </td>
                  <td className="px-4 py-2">
                    <input type="checkbox" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} />
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex justify-end gap-3">
                      <button onClick={save} className="text-green-700 hover:underline">Save</button>
                      <button onClick={() => { setEditId(null); setDraft(null); }} className="text-slate-500 hover:underline">Cancel</button>
                    </div>
                  </td>
                </tr>
              ) : (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-4 py-2 font-medium text-slate-800">{c.name}</td>
                  <td className="px-4 py-2 text-slate-600">{c.region ?? "—"}</td>
                  <td className="px-4 py-2 text-slate-600">{c.latitude ?? "—"}</td>
                  <td className="px-4 py-2 text-slate-600">{c.longitude ?? "—"}</td>
                  <td className="px-4 py-2">{c.active ? "Yes" : "No"}</td>
                  <td className="px-4 py-2">
                    <div className="flex justify-end gap-3">
                      <button onClick={() => startEdit(c)} className="text-sky-600 hover:underline">Edit</button>
                      <button onClick={() => remove(c.id)} className="text-red-600 hover:underline">Delete</button>
                    </div>
                  </td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminCities;

const Field = ({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) => (
  <label className="block">
    <span className="block text-xs font-medium text-slate-600">
      {label}
      {required && <span className="text-red-500"> *</span>}
    </span>
    <span className="mt-1 block">{children}</span>
  </label>
);
