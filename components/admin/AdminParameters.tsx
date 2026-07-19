"use client";

import { useState } from "react";
import { COMPARISONS, type Comparison } from "@/lib/domain";

export type ParamRow = {
  id: string;
  key: string;
  name: string;
  unit: string;
  minValue: number | null;
  maxValue: number | null;
  comparison: Comparison;
  required: boolean;
  sortOrder: number;
  active: boolean;
};

const numOrNull = (s: string) => (s.trim() === "" ? null : Number(s));

const AdminParameters = ({ initial }: { initial: ParamRow[] }) => {
  const [rows, setRows] = useState(initial);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    key: "", name: "", unit: "", comparison: "MAX" as Comparison,
    minValue: "", maxValue: "", required: false, sortOrder: "",
  });
  const [adding, setAdding] = useState(false);

  const [editId, setEditId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ParamRow | null>(null);

  const add = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setError(null);
    setAdding(true);
    const res = await fetch("/api/parameters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key: form.key,
        name: form.name,
        unit: form.unit,
        comparison: form.comparison,
        minValue: numOrNull(form.minValue),
        maxValue: numOrNull(form.maxValue),
        required: form.required,
        sortOrder: form.sortOrder.trim() === "" ? undefined : Number(form.sortOrder),
      }),
    });
    setAdding(false);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return setError(data.error ?? "Failed to add parameter.");
    setRows((prev) => [...prev, data.parameter].sort((a, b) => a.sortOrder - b.sortOrder));
    setForm({ key: "", name: "", unit: "", comparison: "MAX", minValue: "", maxValue: "", required: false, sortOrder: "" });
  };

  const save = async () => {
    if (!draft) return;
    setError(null);
    const res = await fetch(`/api/parameters/${draft.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: draft.name, unit: draft.unit, comparison: draft.comparison,
        minValue: draft.minValue, maxValue: draft.maxValue,
        required: draft.required, sortOrder: draft.sortOrder, active: draft.active,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return setError(data.error ?? "Failed to save.");
    setRows((prev) => prev.map((r) => (r.id === draft.id ? data.parameter : r)));
    setEditId(null); setDraft(null);
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this parameter?")) return;
    setError(null);
    const res = await fetch(`/api/parameters/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return setError(data.error ?? "Failed to delete.");
    }
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div>
      {error && <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <form onSubmit={add} className="mb-6 grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-4">
        <LabeledField label="Key *"><input value={form.key} onChange={(e) => setForm({ ...form, key: e.target.value })} required placeholder="e.g. arsenic" className="input" /></LabeledField>
        <LabeledField label="Name *"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="input" /></LabeledField>
        <LabeledField label="Unit *"><input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} required placeholder="mg/L" className="input" /></LabeledField>
        <LabeledField label="Comparison">
          <select value={form.comparison} onChange={(e) => setForm({ ...form, comparison: e.target.value as Comparison })} className="input">
            {COMPARISONS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </LabeledField>
        <LabeledField label="Min"><input type="number" step="any" value={form.minValue} onChange={(e) => setForm({ ...form, minValue: e.target.value })} className="input" /></LabeledField>
        <LabeledField label="Max"><input type="number" step="any" value={form.maxValue} onChange={(e) => setForm({ ...form, maxValue: e.target.value })} className="input" /></LabeledField>
        <LabeledField label="Sort order"><input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} className="input" /></LabeledField>
        <label className="flex items-end gap-2 pb-2 text-sm text-slate-700">
          <input type="checkbox" checked={form.required} onChange={(e) => setForm({ ...form, required: e.target.checked })} />
          Required
        </label>
        <div className="col-span-2 sm:col-span-4">
          <button type="submit" disabled={adding} className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-60">
            {adding ? "Adding…" : "Add parameter"}
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Unit</th>
              <th className="px-3 py-2">Rule</th>
              <th className="px-3 py-2">Min</th>
              <th className="px-3 py-2">Max</th>
              <th className="px-3 py-2">Req</th>
              <th className="px-3 py-2">Order</th>
              <th className="px-3 py-2">Active</th>
              <th className="px-3 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((p) =>
              editId === p.id && draft ? (
                <tr key={p.id} className="bg-sky-50/40">
                  <td className="px-3 py-2"><input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className="input w-32" /></td>
                  <td className="px-3 py-2"><input value={draft.unit} onChange={(e) => setDraft({ ...draft, unit: e.target.value })} className="input w-20" /></td>
                  <td className="px-3 py-2">
                    <select value={draft.comparison} onChange={(e) => setDraft({ ...draft, comparison: e.target.value as Comparison })} className="input w-28">
                      {COMPARISONS.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </td>
                  <td className="px-3 py-2"><input type="number" step="any" value={draft.minValue ?? ""} onChange={(e) => setDraft({ ...draft, minValue: numOrNull(e.target.value) })} className="input w-20" /></td>
                  <td className="px-3 py-2"><input type="number" step="any" value={draft.maxValue ?? ""} onChange={(e) => setDraft({ ...draft, maxValue: numOrNull(e.target.value) })} className="input w-20" /></td>
                  <td className="px-3 py-2"><input type="checkbox" checked={draft.required} onChange={(e) => setDraft({ ...draft, required: e.target.checked })} /></td>
                  <td className="px-3 py-2"><input type="number" value={draft.sortOrder} onChange={(e) => setDraft({ ...draft, sortOrder: Number(e.target.value) })} className="input w-16" /></td>
                  <td className="px-3 py-2"><input type="checkbox" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} /></td>
                  <td className="px-3 py-2">
                    <div className="flex justify-end gap-2">
                      <button onClick={save} className="text-green-700 hover:underline">Save</button>
                      <button onClick={() => { setEditId(null); setDraft(null); }} className="text-slate-500 hover:underline">Cancel</button>
                    </div>
                  </td>
                </tr>
              ) : (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-3 py-2">
                    <div className="font-medium text-slate-800">{p.name}</div>
                    <div className="text-xs text-slate-400">{p.key}</div>
                  </td>
                  <td className="px-3 py-2 text-slate-600">{p.unit}</td>
                  <td className="px-3 py-2 text-slate-600">{p.comparison}</td>
                  <td className="px-3 py-2 text-slate-600">{p.minValue ?? "—"}</td>
                  <td className="px-3 py-2 text-slate-600">{p.maxValue ?? "—"}</td>
                  <td className="px-3 py-2">{p.required ? "Yes" : "—"}</td>
                  <td className="px-3 py-2 text-slate-600">{p.sortOrder}</td>
                  <td className="px-3 py-2">{p.active ? "Yes" : "No"}</td>
                  <td className="px-3 py-2">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => { setEditId(p.id); setDraft({ ...p }); }} className="text-sky-600 hover:underline">Edit</button>
                      <button onClick={() => remove(p.id)} className="text-red-600 hover:underline">Delete</button>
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

export default AdminParameters;

const LabeledField = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="block">
    <span className="block text-xs font-medium text-slate-600">{label}</span>
    <span className="mt-1 block">{children}</span>
  </label>
);
