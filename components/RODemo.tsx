"use client";

import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion";
import EquipmentSVG from "@/components/EquipmentSVG";
import { useTr } from "@/components/LocaleProvider";

interface Stage {
  id: string;
  name: string;
  type: string;
  waterColor: string;
  description: string;
  specs: { label: string; value: string }[];
  applications: string[];
  benefits: string[];
  maintenance: string;
}

/** Scroll-driven interactive walkthrough of a complete RO plant. */
export default function RODemo({
  stages,
  tdsBefore,
  tdsAfter,
}: {
  stages: Stage[];
  tdsBefore: number;
  tdsAfter: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start 0.6", "end 0.9"] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 26, restDelta: 0.001 });
  const t = useTr();
  const tds = useTransform(progress, [0, 1], [tdsBefore, tdsAfter]);
  const barScale = useTransform(progress, [0, 1], [1, 0.02]);

  // Drive the TDS readout straight to the DOM node — no React re-render per
  // scroll frame, so the 14 animated equipment SVGs never re-reconcile and the
  // flowing water stays smooth.
  const tdsRef = useRef<HTMLSpanElement>(null);
  useMotionValueEvent(tds, "change", (v) => {
    const el = tdsRef.current;
    if (el) el.textContent = Math.round(v).toLocaleString();
  });

  return (
    <div ref={containerRef} className="relative">
      {/* Sticky TDS meter */}
      <div className="pointer-events-none sticky top-24 z-20 mx-auto flex max-w-7xl justify-end px-5 lg:px-8">
        <div className="glass pointer-events-auto rounded-2xl px-5 py-3.5 text-right shadow-2xl shadow-black/40">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">{t("Water Quality — TDS")}</p>
          <p className="font-heading text-2xl font-bold tabular-nums text-accent">
            <span ref={tdsRef}>{tdsBefore.toLocaleString()}</span>{" "}
            <span className="text-sm font-medium text-white/60">ppm</span>
          </p>
          <div className="mt-1.5 h-1.5 w-40 overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full origin-left rounded-full bg-gradient-to-r from-amber-500 via-sky-400 to-cyan-300 will-change-transform"
              style={{ scaleX: barScale }}
            />
          </div>
        </div>
      </div>

      {/* vertical animated pipeline — scaleY is GPU-composited (no per-frame layout) */}
      <div className="absolute bottom-24 left-1/2 top-0 hidden w-1 -translate-x-1/2 lg:block">
        <div className="h-full w-full rounded-full bg-white/5" />
        <motion.div
          className="absolute inset-0 origin-top rounded-full bg-gradient-to-b from-amber-500/70 via-sky-400 to-cyan-300 will-change-transform"
          style={{ scaleY: progress }}
        />
      </div>

      <div className="relative mx-auto max-w-7xl space-y-24 px-5 pb-24 lg:space-y-36 lg:px-8">
        {stages.map((stage, i) => (
          <StageBlock key={stage.id} stage={stage} index={i} total={stages.length} />
        ))}
      </div>
    </div>
  );
}

function StageBlock({ stage, index, total }: { stage: Stage; index: number; total: number }) {
  const [tab, setTab] = useState<"specs" | "apps" | "maint">("specs");
  const t = useTr();
  const left = index % 2 === 0;

  return (
    <motion.section
      id={stage.id}
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, ease: [0.21, 0.65, 0.35, 1] }}
      className={`relative grid items-center gap-10 lg:grid-cols-2 lg:gap-20 ${left ? "" : "lg:[direction:rtl]"}`}
    >
      {/* stage number node on the pipeline */}
      <div className="absolute left-1/2 top-1/2 z-10 hidden h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-accent bg-primary font-heading text-sm font-bold text-accent lg:grid">
        {index + 1}
      </div>

      {/* Illustration */}
      <motion.div
        whileHover={{ scale: 1.02 }}
        className="glass group relative aspect-[5/4] overflow-hidden rounded-3xl p-6 [direction:ltr]"
      >
        <div className="absolute right-4 top-4 rounded-full bg-black/30 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-white/50">
          Stage {String(index + 1).padStart(2, "0")} / {total}
        </div>
        <EquipmentSVG type={stage.type} waterColor={stage.waterColor} />
        <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
          <div className="absolute inset-0 bg-gradient-to-t from-accent/10 to-transparent" />
        </div>
      </motion.div>

      {/* Copy */}
      <div className="[direction:ltr]">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">{t("Stage")} {index + 1}</p>
        <h3 className="mt-2 font-heading text-2xl font-bold text-white lg:text-3xl">{stage.name}</h3>
        <p className="mt-4 leading-relaxed text-white/70">{stage.description}</p>

        {/* benefits chips */}
        <div className="mt-5 flex flex-wrap gap-2">
          {stage.benefits.map((b) => (
            <span key={b} className="rounded-full border border-accent/25 bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
              {b}
            </span>
          ))}
        </div>

        {/* tabs */}
        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5">
          <div className="flex border-b border-white/10 text-xs font-semibold uppercase tracking-wider">
            {(
              [
                ["specs", t("Specifications")],
                ["apps", t("Applications")],
                ["maint", t("Maintenance")],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`flex-1 px-4 py-3 transition-colors ${
                  tab === key ? "border-b-2 border-accent text-accent" : "text-white/50 hover:text-white/80"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="p-5 text-sm">
            {tab === "specs" && (
              <dl className="space-y-2.5">
                {stage.specs.map((s) => (
                  <div key={s.label} className="flex justify-between gap-4">
                    <dt className="text-white/50">{s.label}</dt>
                    <dd className="text-right font-medium text-white">{s.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {tab === "apps" && (
              <ul className="space-y-2">
                {stage.applications.map((a) => (
                  <li key={a} className="flex items-center gap-2.5 text-white/80">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    {a}
                  </li>
                ))}
              </ul>
            )}
            {tab === "maint" && <p className="leading-relaxed text-white/70">{stage.maintenance}</p>}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
