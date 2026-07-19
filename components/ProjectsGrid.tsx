"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTr } from "@/components/LocaleProvider";

const HUES = [205, 190, 220, 175, 235, 195, 210, 185];

export default function ProjectsGrid({ projects, categories }: { projects: any[]; categories: string[] }) {
  const [cat, setCat] = useState<string>("All");
  const t = useTr();
  const filtered = cat === "All" ? projects : projects.filter((p) => p.category === cat);

  return (
    <div>
      <div className="mb-10 flex flex-wrap gap-2">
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

      <motion.div layout className="columns-1 gap-6 sm:columns-2 lg:columns-3">
        <AnimatePresence mode="popLayout">
          {filtered.map((p, i) => {
            const hue = HUES[i % HUES.length];
            const tall = i % 3 === 0;
            return (
              <motion.div
                key={p.slug}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4 }}
                className="mb-6 break-inside-avoid"
              >
                <Link
                  href={`/projects/${p.slug}`}
                  className="group block overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
                >
                  <div
                    className={`relative ${tall ? "aspect-[4/5]" : "aspect-[4/3]"} overflow-hidden`}
                    style={p.image ? undefined : { background: `linear-gradient(140deg, hsl(${hue} 65% 18%), hsl(${hue} 55% 34%))` }}
                  >
                    {p.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.image} alt={p.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    ) : (
                      <>
                        <div className="grid-texture absolute inset-0 opacity-60" />
                        <svg viewBox="0 0 24 24" className="absolute left-1/2 top-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2 fill-white/20 transition-transform duration-500 group-hover:scale-110">
                          <path d="M12 2.5c3.5 4.5 6.5 8 6.5 11.5a6.5 6.5 0 1 1-13 0C5.5 10.5 8.5 7 12 2.5Z" />
                        </svg>
                      </>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                    <span className="absolute left-4 top-4 rounded-full bg-black/45 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                      {p.category}
                    </span>
                    {p.status && (
                      <span className="absolute bottom-4 left-4 right-4 truncate rounded-full bg-accent/90 px-3 py-1 text-[11px] font-semibold text-primary backdrop-blur">
                        {p.status}
                      </span>
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="font-heading text-lg font-bold text-primary transition-colors group-hover:text-accent-deep">
                      {p.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-500">{p.location}</p>
                    <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">{p.summary}</p>
                    <p className="mt-4 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-accent-deep">
                      <span>{p.capacity}</span>
                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
