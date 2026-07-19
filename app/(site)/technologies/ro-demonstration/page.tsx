import type { Metadata } from "next";
import Link from "next/link";
import { getContent } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import { tr } from "@/lib/dictionary";
import Reveal from "@/components/Reveal";
import RODemo from "@/components/RODemo";
import CTABand from "@/components/CTABand";

export const metadata: Metadata = {
  title: "Reverse Osmosis Demonstration",
  description: "Interactive animated walkthrough of a complete reverse osmosis plant, stage by stage.",
};

export default async function RODemoPage() {
  const locale = await getLocale();
  const t = (s: string) => tr(locale, s);
  const tech = getContent("technologies", locale);
  const demo = tech.roDemo;

  return (
    <div className="bg-primary">
      {/* Intro */}
      <section className="relative overflow-hidden pb-16 pt-36 lg:pt-44">
        <div className="grid-texture absolute inset-0" />
        <div className="absolute -left-24 top-20 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative mx-auto max-w-4xl px-5 text-center lg:px-8">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-accent">{t("Interactive Demonstration")}</p>
            <h1 className="mt-4 text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">{demo.title}</h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/70">{demo.intro}</p>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="mx-auto mt-10 flex max-w-md items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-8 py-5 backdrop-blur">
              <div className="text-center">
                <p className="font-heading text-3xl font-bold text-amber-400">{demo.tdsBefore.toLocaleString()}</p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-white/50">{t("Feed TDS (ppm)")}</p>
              </div>
              <svg viewBox="0 0 24 24" className="h-8 w-8 stroke-accent" fill="none" strokeWidth="2">
                <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div className="text-center">
                <p className="font-heading text-3xl font-bold text-accent">{demo.tdsAfter}</p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-white/50">{t("Product TDS (ppm)")}</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.35}>
            <p className="mt-10 flex items-center justify-center gap-2 text-sm text-white/40">
              <span className="flex h-9 w-6 items-start justify-center rounded-full border border-white/20 p-1">
                <span className="animate-scroll-dot h-1.5 w-1 rounded-full bg-accent" />
              </span>
              {t("Scroll to begin the process")}
            </p>
          </Reveal>
        </div>
      </section>

      {/* The scroll experience */}
      <RODemo stages={demo.stages} tdsBefore={demo.tdsBefore} tdsAfter={demo.tdsAfter} />

      {/* Wrap-up */}
      <section className="relative border-t border-white/10 py-20">
        <div className="mx-auto max-w-3xl px-5 text-center">
          <Reveal>
            <h2 className="font-heading text-3xl font-bold text-white">
              {t("From")} {demo.tdsBefore.toLocaleString()} ppm {t("to")} {demo.tdsAfter} ppm.
            </h2>
            <p className="mt-4 text-white/70">
              {t("That's the journey your water would take through one of our plants. Explore the other treatment technologies, or talk to our engineers about your own water.")}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link href="/technologies" className="rounded-full border border-white/25 px-7 py-3.5 font-heading text-sm font-bold uppercase tracking-wider text-white transition-colors hover:border-accent hover:text-accent">
                {t("More Technologies")}
              </Link>
              <Link href="/quote" className="btn-liquid rounded-full bg-accent px-7 py-3.5 font-heading text-sm font-bold uppercase tracking-wider text-primary">
                {t("Request a Quote")}
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
