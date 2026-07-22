"use client";

import { Fragment, useMemo, useState } from "react";
import type { Lead, LeadStatus } from "@/lib/content";

const STATUSES: LeadStatus[] = ["new", "contacted", "qualified", "won", "lost"];
const STATUS_COLORS: Record<LeadStatus, string> = {
  new: "bg-sky-100 text-sky-700",
  contacted: "bg-amber-100 text-amber-700",
  qualified: "bg-violet-100 text-violet-700",
  won: "bg-emerald-100 text-emerald-700",
  lost: "bg-slate-200 text-slate-500",
};

export default function LeadsManager({ initialLeads }: { initialLeads: Lead[] }) {
  const [leads, setLeads] = useState(initialLeads);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<string>("all");
  const [type, setType] = useState<string>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [view, setView] = useState<"active" | "trash">("active");
  const [error, setError] = useState("");

  const types = useMemo(() => Array.from(new Set(initialLeads.map((l) => l.type))), [initialLeads]);
  const trashCount = useMemo(() => leads.filter((l) => l.deletedAt).length, [leads]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads.filter(
      (l) =>
        (view === "trash" ? !!l.deletedAt : !l.deletedAt) &&
        (status === "all" || l.status === status) &&
        (type === "all" || l.type === type) &&
        (!q ||
          [l.name, l.company, l.email, l.phone, l.service, l.message, l.country]
            .filter(Boolean)
            .some((f) => f!.toLowerCase().includes(q)))
    );
  }, [leads, query, status, type, view]);

  /** Apply an optimistic change, and roll it back if the server rejects it. */
  async function withRollback(apply: (prev: Lead[]) => Lead[], req: () => Promise<Response>) {
    const snapshot = leads;
    setLeads(apply);
    setError("");
    try {
      const res = await req();
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setLeads(snapshot);
        setError(body.error || "That didn't save — please try again.");
      }
    } catch {
      setLeads(snapshot);
      setError("Could not reach the server — change not saved.");
    }
  }

  async function patchLead(id: string, patch: Partial<Lead>) {
    await withRollback(
      (prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)),
      () =>
        fetch(`/api/leads/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        }),
    );
  }

  /** Soft delete — moves the lead to the recycle bin. */
  async function trashLead(id: string) {
    const stamp = new Date().toISOString();
    await withRollback(
      (prev) => prev.map((l) => (l.id === id ? { ...l, deletedAt: stamp } : l)),
      () => fetch(`/api/leads/${id}`, { method: "DELETE" }),
    );
  }

  async function restoreLead(id: string) {
    await withRollback(
      (prev) => prev.map((l) => (l.id === id ? { ...l, deletedAt: undefined } : l)),
      () =>
        fetch(`/api/leads/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "restore" }),
        }),
    );
  }

  async function purgeLead(id: string) {
    if (!confirm("Permanently delete this lead? This cannot be undone.")) return;
    await withRollback(
      (prev) => prev.filter((l) => l.id !== id),
      () => fetch(`/api/leads/${id}?permanent=1`, { method: "DELETE" }),
    );
  }

  async function emptyTrash() {
    if (!confirm(`Permanently delete all ${trashCount} lead(s) in the recycle bin? This cannot be undone.`)) return;
    await withRollback(
      (prev) => prev.filter((l) => !l.deletedAt),
      () => fetch(`/api/leads/trash`, { method: "DELETE" }),
    );
  }

  function exportCSV() {
    const cols = ["id", "createdAt", "type", "status", "name", "company", "email", "phone", "country", "industry", "service", "assignedTo", "page", "message", "notes"];
    const escape = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [cols.join(","), ...filtered.map((l) => cols.map((c) => escape((l as any)[c])).join(","))].join("\r\n");
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const inputCls = "rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-accent-deep";

  return (
    <div>
      {/* Active / Recycle bin tabs */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          <button
            onClick={() => setView("active")}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              view === "active" ? "bg-primary text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Active leads
          </button>
          <button
            onClick={() => setView("trash")}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              view === "trash" ? "bg-primary text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M4 7h16M9 7V5h6v2m-8 0 1 13h8l1-13" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Recycle bin
            {trashCount > 0 && (
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${view === "trash" ? "bg-white/20" : "bg-slate-200 text-slate-600"}`}>
                {trashCount}
              </span>
            )}
          </button>
        </div>
        {view === "trash" && trashCount > 0 && (
          <button
            onClick={emptyTrash}
            className="rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
          >
            Empty recycle bin
          </button>
        )}
      </div>

      {error && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{error}</p>
      )}

      {/* toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search leads…" className={`${inputCls} flex-1 min-w-48`} />
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputCls}>
          <option value="all">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
        <select value={type} onChange={(e) => setType(e.target.value)} className={inputCls}>
          <option value="all">All sources</option>
          {types.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <button onClick={exportCSV} className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90">
          Export CSV ({filtered.length})
        </button>
      </div>

      {/* table */}
      <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400">
              <th className="px-5 py-4 font-semibold">Lead</th>
              <th className="px-5 py-4 font-semibold">Source</th>
              <th className="px-5 py-4 font-semibold">Interest</th>
              <th className="px-5 py-4 font-semibold">Date</th>
              <th className="px-5 py-4 font-semibold">Assigned</th>
              <th className="px-5 py-4 font-semibold">Status</th>
              <th className="px-5 py-4" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((l) => (
              <Fragment key={l.id}>
                <tr className="border-b border-slate-50 transition-colors hover:bg-slate-50/60">
                  <td className="px-5 py-4">
                    <button onClick={() => setOpenId(openId === l.id ? null : l.id)} className="text-left">
                      <p className="font-semibold text-slate-800">{l.name}</p>
                      <p className="text-xs text-slate-400">{l.company ? `${l.company} · ` : ""}{l.email}</p>
                    </button>
                  </td>
                  <td className="px-5 py-4"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs capitalize text-slate-600">{l.type}</span></td>
                  <td className="max-w-40 truncate px-5 py-4 text-slate-600">{l.service || "—"}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">{new Date(l.createdAt).toLocaleDateString()}</td>
                  <td className="px-5 py-4">
                    <input
                      defaultValue={l.assignedTo || ""}
                      placeholder="Assign…"
                      onBlur={(e) => e.target.value !== (l.assignedTo || "") && patchLead(l.id, { assignedTo: e.target.value })}
                      className="w-24 rounded-lg border border-transparent bg-transparent px-2 py-1 text-xs hover:border-slate-200 focus:border-accent-deep focus:outline-none"
                    />
                  </td>
                  <td className="px-5 py-4">
                    <select
                      value={l.status}
                      onChange={(e) => patchLead(l.id, { status: e.target.value as LeadStatus })}
                      className={`rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-wide outline-none ${STATUS_COLORS[l.status]}`}
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {view === "trash" ? (
                      <span className="flex items-center justify-end gap-3">
                        <button onClick={() => restoreLead(l.id)} className="text-xs font-semibold text-accent-deep transition-colors hover:underline">
                          Restore
                        </button>
                        <button onClick={() => purgeLead(l.id)} className="text-xs text-slate-300 transition-colors hover:text-red-500">
                          Delete forever
                        </button>
                      </span>
                    ) : (
                      <button onClick={() => trashLead(l.id)} className="text-xs text-slate-300 transition-colors hover:text-red-500">
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
                {openId === l.id && (
                  <tr className="border-b border-slate-100 bg-slate-50/80">
                    <td colSpan={7} className="px-5 py-5">
                      <div className="grid gap-6 lg:grid-cols-2">
                        <div className="space-y-2 text-sm">
                          <p><span className="font-semibold text-slate-500">Phone:</span> {l.phone || "—"}</p>
                          <p><span className="font-semibold text-slate-500">Country:</span> {l.country || "—"} · <span className="font-semibold text-slate-500">Industry:</span> {l.industry || "—"}</p>
                          <p><span className="font-semibold text-slate-500">Submitted from:</span> <span className="font-mono text-xs">{l.page || "—"}</span></p>
                          <p className="whitespace-pre-wrap rounded-xl bg-white p-4 text-slate-700">{l.message || "No message."}</p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Internal notes</p>
                          <textarea
                            defaultValue={l.notes || ""}
                            rows={4}
                            onBlur={(e) => e.target.value !== (l.notes || "") && patchLead(l.id, { notes: e.target.value })}
                            placeholder="Add notes — saved on blur"
                            className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-accent-deep"
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-16 text-center text-slate-400">
                  {view === "trash"
                    ? "The recycle bin is empty. Deleted leads land here and can be restored."
                    : "No leads match. Submissions from any website form appear here instantly."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
