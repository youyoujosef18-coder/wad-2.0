"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import ServiceIcon from "@/components/ServiceIcon";
import { useTr } from "@/components/LocaleProvider";

const CAT_ICONS: Record<string, string> = {
  "Treatment Systems": "membrane",
  "Vessels & Media": "filter",
  "Valves & Dosing": "pipes",
  Instrumentation: "monitor",
  Disinfection: "sun",
  "Consumables & Accessories": "flask",
};

export default function ProductsCatalog({ products, categories }: { products: any[]; categories: string[] }) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("All");
  const t = useTr();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (cat !== "All" && p.category !== cat) return false;
      if (!q) return true;
      // Any of these may be missing on a product still being edited.
      const haystack = `${p.name ?? ""} ${p.short ?? ""} ${p.category ?? ""}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [products, query, cat]);

  return (
    <div>
      <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {["All", ...categories].map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
                cat === c
                  ? "bg-primary text-white shadow-lg shadow-primary/25"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-accent-deep hover:text-accent-deep"
              }`}
            >
              {c === "All" ? t("All") : c}
            </button>
          ))}
        </div>
        <div className="relative lg:w-80">
          <svg viewBox="0 0 24 24" className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 stroke-slate-400" fill="none" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Search products…")}
            className="w-full rounded-full border border-slate-200 bg-white py-3 pl-11 pr-5 text-sm outline-none transition-colors focus:border-accent-deep"
          />
        </div>
      </div>

      {filtered.length === 0 && (
        <p className="py-20 text-center text-slate-500">{t("No products match your search.")}</p>
      )}

      <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {filtered.map((p) => (
            <motion.div
              key={p.slug}
              layout
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.35 }}
            >
              <Link
                href={`/products/${p.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative flex aspect-[16/9] items-center justify-center overflow-hidden bg-white">
                  {p.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.image}
                      alt={p.name}
                      className="h-full w-full object-contain p-3 transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <>
                      <div className="absolute inset-0 bg-gradient-to-br from-primary to-primary-light" />
                      <div className="grid-texture absolute inset-0 opacity-50" />
                      <span className="relative grid h-16 w-16 place-items-center rounded-2xl bg-accent/10 text-accent ring-1 ring-accent/30 transition-transform duration-500 group-hover:scale-110">
                        <ServiceIcon name={CAT_ICONS[p.category] ?? "droplet"} className="h-8 w-8" />
                      </span>
                    </>
                  )}
                  <span className="absolute left-4 top-4 rounded-full bg-black/40 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                    {p.category}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-heading text-lg font-bold text-primary transition-colors group-hover:text-accent-deep">{p.name}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{p.short}</p>
                  <div className="mt-5 flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-accent-deep">{t("View details")}</span>
                    <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-accent-deep transition-transform group-hover:translate-x-1" fill="none" strokeWidth="2.5">
                      <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
