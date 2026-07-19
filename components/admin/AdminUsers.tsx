"use client";

import { useState } from "react";
import { ROLES, type Role } from "@/lib/domain";

export type UserRow = {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
};

const AdminUsers = ({
  initial,
  currentUserId,
}: {
  initial: UserRow[];
  currentUserId: string;
}) => {
  const [users, setUsers] = useState(initial);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({ name: "", email: "", password: "", role: "LAB_TECH" as Role });
  const [adding, setAdding] = useState(false);

  const [editId, setEditId] = useState<string | null>(null);
  const [draft, setDraft] = useState<{ name: string; email: string; role: Role; password: string } | null>(null);

  const add = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setError(null);
    setAdding(true);
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setAdding(false);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return setError(data.error ?? "Failed to add user.");
    setUsers((prev) => [...prev, data.user]);
    setForm({ name: "", email: "", password: "", role: "LAB_TECH" });
  };

  const save = async (id: string) => {
    if (!draft) return;
    setError(null);
    const body: Record<string, unknown> = {
      name: draft.name,
      email: draft.email,
      role: draft.role,
    };
    if (draft.password.trim() !== "") body.password = draft.password;
    const res = await fetch(`/api/users/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return setError(data.error ?? "Failed to save.");
    setUsers((prev) => prev.map((u) => (u.id === id ? data.user : u)));
    setEditId(null); setDraft(null);
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this user?")) return;
    setError(null);
    const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return setError(data.error ?? "Failed to delete.");
    }
    setUsers((prev) => prev.filter((u) => u.id !== id));
  };

  return (
    <div>
      {error && <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <form onSubmit={add} className="mb-6 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-4">
        <LabeledField label="Name *"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="input" /></LabeledField>
        <LabeledField label="Email *"><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required className="input" /></LabeledField>
        <LabeledField label="Password *"><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={6} className="input" /></LabeledField>
        <LabeledField label="Role">
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })} className="input">
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </LabeledField>
        <div className="sm:col-span-4">
          <button type="submit" disabled={adding} className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-60">
            {adding ? "Adding…" : "Add user"}
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-2">Name</th>
              <th className="px-4 py-2">Email</th>
              <th className="px-4 py-2">Role</th>
              <th className="px-4 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) =>
              editId === u.id && draft ? (
                <tr key={u.id} className="bg-sky-50/40">
                  <td className="px-4 py-2"><input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className="input w-36" /></td>
                  <td className="px-4 py-2"><input type="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} className="input w-52" /></td>
                  <td className="px-4 py-2">
                    <select value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value as Role })} className="input w-32">
                      {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex items-center justify-end gap-2">
                      <input
                        type="password"
                        placeholder="New password (optional)"
                        value={draft.password}
                        onChange={(e) => setDraft({ ...draft, password: e.target.value })}
                        className="input w-44"
                      />
                      <button onClick={() => save(u.id)} className="text-green-700 hover:underline">Save</button>
                      <button onClick={() => { setEditId(null); setDraft(null); }} className="text-slate-500 hover:underline">Cancel</button>
                    </div>
                  </td>
                </tr>
              ) : (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="px-4 py-2 font-medium text-slate-800">
                    {u.name}
                    {u.id === currentUserId && <span className="ml-2 text-xs text-slate-400">(you)</span>}
                  </td>
                  <td className="px-4 py-2 text-slate-600">{u.email}</td>
                  <td className="px-4 py-2">
                    <span className={`rounded px-2 py-0.5 text-xs font-medium ${u.role === "ADMIN" ? "bg-purple-100 text-purple-700" : "bg-slate-100 text-slate-600"}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex justify-end gap-3">
                      <button onClick={() => { setEditId(u.id); setDraft({ name: u.name, email: u.email, role: u.role, password: "" }); }} className="text-sky-600 hover:underline">Edit</button>
                      {u.id !== currentUserId && (
                        <button onClick={() => remove(u.id)} className="text-red-600 hover:underline">Delete</button>
                      )}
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

export default AdminUsers;

const LabeledField = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="block">
    <span className="block text-xs font-medium text-slate-600">{label}</span>
    <span className="mt-1 block">{children}</span>
  </label>
);
