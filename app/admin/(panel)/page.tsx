import Link from "next/link";
import { getContent, getLeads } from "@/lib/content";

export default function AdminDashboard() {
  // Recycle-bin leads are excluded from every dashboard figure.
  const leads = getLeads().filter((l) => !l.deletedAt);
  const services = getContent("services").items.length;
  const projects = getContent("projects").items.length;
  const products = getContent("products").items.length;
  const posts = getContent("blog").items.length;

  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const monthStart = `${now.toISOString().slice(0, 7)}-01`;
  const todayLeads = leads.filter((l) => l.createdAt.slice(0, 10) === today).length;
  const monthLeads = leads.filter((l) => l.createdAt >= monthStart).length;
  const newLeads = leads.filter((l) => l.status === "new").length;
  const wonLeads = leads.filter((l) => l.status === "won").length;
  const conversion = leads.length ? Math.round((wonLeads / leads.length) * 100) : 0;

  // leads per day, last 14 days
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (13 - i));
    const key = d.toISOString().slice(0, 10);
    return { key, label: d.getDate(), count: leads.filter((l) => l.createdAt.slice(0, 10) === key).length };
  });
  const maxDay = Math.max(1, ...days.map((d) => d.count));

  // by type
  const byType = Object.entries(
    leads.reduce<Record<string, number>>((acc, l) => ((acc[l.type] = (acc[l.type] || 0) + 1), acc), {})
  ).sort((a, b) => b[1] - a[1]);

  // top pages
  const byPage = Object.entries(
    leads.reduce<Record<string, number>>((acc, l) => {
      const p = l.page || "unknown";
      acc[p] = (acc[p] || 0) + 1;
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1]).slice(0, 6);

  const stats = [
    { label: "Today's Leads", value: todayLeads, accent: true },
    { label: "Monthly Leads", value: monthLeads },
    { label: "Awaiting Action", value: newLeads },
    { label: "Conversion", value: `${conversion}%` },
    { label: "Services", value: services },
    { label: "Projects", value: projects },
    { label: "Products", value: products },
    { label: "Blog Posts", value: posts },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          {now.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </p>
      </div>

      {/* stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className={`rounded-2xl p-5 shadow-sm ${s.accent ? "bg-primary text-white" : "bg-white"}`}>
            <p className={`text-xs font-semibold uppercase tracking-wider ${s.accent ? "text-accent" : "text-slate-400"}`}>{s.label}</p>
            <p className={`mt-2 font-heading text-3xl font-bold ${s.accent ? "text-white" : "text-slate-900"}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* leads chart */}
        <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-bold text-slate-900">Leads — Last 14 Days</h2>
            <Link href="/admin/leads" className="text-xs font-semibold text-accent-deep hover:underline">View all →</Link>
          </div>
          <div className="mt-6 flex h-40 items-end gap-1.5">
            {days.map((d) => (
              <div key={d.key} className="group flex flex-1 flex-col items-center gap-1.5">
                <span className="text-[10px] font-bold text-slate-400 opacity-0 transition-opacity group-hover:opacity-100">{d.count}</span>
                <div
                  className="w-full rounded-t-md bg-gradient-to-t from-accent-deep to-accent transition-all group-hover:opacity-80"
                  style={{ height: `${Math.max(4, (d.count / maxDay) * 100)}%` }}
                />
                <span className="text-[10px] text-slate-400">{d.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* by type */}
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="font-heading font-bold text-slate-900">Leads by Source</h2>
          <div className="mt-5 space-y-3.5">
            {byType.length === 0 && <p className="text-sm text-slate-400">No leads yet — forms across the site feed this panel.</p>}
            {byType.map(([type, count]) => (
              <div key={type}>
                <div className="flex justify-between text-xs font-medium">
                  <span className="capitalize text-slate-600">{type}</span>
                  <span className="text-slate-400">{count}</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-accent-deep" style={{ width: `${(count / leads.length) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* recent activity */}
        <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="font-heading font-bold text-slate-900">Recent Activity</h2>
          <div className="mt-4 divide-y divide-slate-100">
            {leads.slice(0, 6).map((l) => (
              <div key={l.id} className="flex items-center justify-between gap-4 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {l.name} {l.company ? <span className="font-normal text-slate-400">· {l.company}</span> : null}
                  </p>
                  <p className="truncate text-xs text-slate-400">
                    <span className="capitalize">{l.type}</span>
                    {l.service ? ` · ${l.service}` : ""} · {new Date(l.createdAt).toLocaleString()}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                  l.status === "new" ? "bg-sky-100 text-sky-700" : l.status === "won" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                }`}>
                  {l.status}
                </span>
              </div>
            ))}
            {leads.length === 0 && <p className="py-4 text-sm text-slate-400">Nothing yet. Submit any form on the site to see it here.</p>}
          </div>
        </div>

        {/* top pages */}
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="font-heading font-bold text-slate-900">Top Converting Pages</h2>
          <div className="mt-4 space-y-3">
            {byPage.map(([page, count]) => (
              <div key={page} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-2.5">
                <span className="truncate font-mono text-xs text-slate-600">{page}</span>
                <span className="shrink-0 text-xs font-bold text-accent-deep">{count}</span>
              </div>
            ))}
            {byPage.length === 0 && <p className="text-sm text-slate-400">No data yet.</p>}
          </div>
        </div>
      </div>

      {/* quick actions */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { href: "/admin/branding", title: "Rebrand the Site", text: "Company name, logo, colors, contact — white-label in minutes." },
          { href: "/admin/content", title: "Edit Content", text: "Every page, service, project and product is editable." },
          { href: "/admin/leads", title: "Work the Pipeline", text: "Update statuses, assign salespeople, export CSV." },
        ].map((a) => (
          <Link key={a.href} href={a.href} className="group rounded-2xl border-2 border-dashed border-slate-200 bg-white/50 p-6 transition-colors hover:border-accent-deep">
            <p className="font-heading font-bold text-slate-800 group-hover:text-accent-deep">{a.title} →</p>
            <p className="mt-1.5 text-sm text-slate-500">{a.text}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
