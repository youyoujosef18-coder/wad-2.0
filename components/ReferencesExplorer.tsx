"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTr } from "@/components/LocaleProvider";

export default function ReferencesExplorer({
  items,
  industries,
  countries,
}: {
  items: any[];
  industries: string[];
  countries: string[];
}) {
  const [query, setQuery] = useState("");
  const [industry, setIndustry] = useState("All");
  const [country, setCountry] = useState("All");
  const [view, setView] = useState<"grid" | "timeline">("grid");
  const t = useTr();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter(
        (r) =>
          (industry === "All" || r.industry === industry) &&
          (country === "All" || r.country === country) &&
          (!q || r.client.toLowerCase().includes(q) || r.scope.toLowerCase().includes(q) || r.story.toLowerCase().includes(q))
      )
      .sort((a, b) => b.year.localeCompare(a.year));
  }, [items, query, industry, country]);

  const selectCls =
    "rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-colors focus:border-accent-deep";

  return (
    <div>
      <div className="mb-10 flex flex-col gap-3 lg:flex-row lg:items-center">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("Search references…")}
          className="flex-1 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm outline-none transition-colors focus:border-accent-deep"
        />
        <select value={industry} onChange={(e) => setIndustry(e.target.value)} className={selectCls}>
          <option value="All">{t("All industries")}</option>
          {industries.map((i) => <option key={i} value={i}>{i}</option>)}
        </select>
        <select value={country} onChange={(e) => setCountry(e.target.value)} className={selectCls}>
          <option value="All">{t("All locations")}</option>
          {countries.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <div className="flex rounded-full border border-slate-200 bg-white p-1 text-sm font-medium">
          {(["grid", "timeline"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`rounded-full px-4 py-1.5 capitalize transition-colors ${view === v ? "bg-primary text-white" : "text-slate-500"}`}
            >
              {t(v)}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 && <p className="py-16 text-center text-slate-500">{t("No references match your filters.")}</p>}

      {view === "grid" ? (
        <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((r) => (
              <motion.div
                key={r.client + r.year}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-lg"
              >
                <div className="flex items-start justify-between gap-3">
                  {/* client logo placeholder */}
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-surface font-heading text-sm font-bold text-accent-deep ring-1 ring-slate-200">
                    {r.client.split(" ").map((w: string) => w[0]).slice(0, 2).join("")}
                  </div>
                  <span className="rounded-full bg-surface px-3 py-1 font-mono text-xs text-slate-500">{r.year}</span>
                </div>
                <h3 className="mt-4 font-heading font-bold text-primary">{r.client}</h3>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-accent-deep">
                  {r.industry} · {r.country}
                </p>
                <p className="mt-3 text-sm font-medium text-slate-700">{r.scope}</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">{r.story}</p>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="relative ml-4 border-l-2 border-slate-200 pl-8">
          {filtered.map((r, i) => (
            <motion.div
              key={r.client + r.year}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="relative pb-10 last:pb-0"
            >
              <span className="absolute -left-[41px] top-1 grid h-6 w-6 place-items-center rounded-full border-2 border-accent-deep bg-white">
                <span className="h-2 w-2 rounded-full bg-accent-deep" />
              </span>
              <p className="font-mono text-sm font-bold text-accent-deep">{r.year}</p>
              <h3 className="mt-1 font-heading font-bold text-primary">{r.client} — {r.scope}</h3>
              <p className="mt-1 text-sm text-slate-500">{r.industry} · {r.country}</p>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">{r.story}</p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
