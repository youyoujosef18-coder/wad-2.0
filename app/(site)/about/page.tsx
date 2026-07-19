import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import StatsBand from "@/components/StatsBand";
import CTABand from "@/components/CTABand";

export const metadata: Metadata = { title: "About Us" };

export default async function AboutPage() {
  const locale = await getLocale();
  const about = getContent("about", locale);

  return (
    <>
      <PageHero {...about.hero} />

      {/* Mission / Vision */}
      <section className="bg-white py-24">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 lg:grid-cols-2 lg:px-8">
          {[about.mission, about.vision].map((block: any, i: number) => (
            <Reveal key={block.title} delay={i * 0.1}>
              <div className="relative h-full overflow-hidden rounded-[2rem] bg-primary p-10 lg:p-12">
                <div className="grid-texture absolute inset-0" />
                <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-accent/10 blur-2xl" />
                <p className="relative text-xs font-bold uppercase tracking-[0.3em] text-accent">{i === 0 ? "01" : "02"}</p>
                <h2 className="relative mt-4 font-heading text-2xl font-bold text-white lg:text-3xl">{block.title}</h2>
                <p className="relative mt-5 text-lg leading-relaxed text-white/70">{block.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* GTE Group */}
      {about.group && (
        <section className="bg-surface py-24">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHeading eyebrow={about.group.eyebrow} title={about.group.title} text={about.group.text} />
            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {about.group.companies.map((c: any, i: number) => (
                <Reveal key={c.name} delay={i * 0.08} variant="scale">
                  <div className={`flex h-full flex-col rounded-3xl border p-7 shadow-sm ${i === 1 ? "border-accent/40 bg-primary" : "border-slate-200 bg-white"}`}>
                    <div className={`flex h-16 items-center justify-center rounded-2xl px-4 ${i === 1 ? "bg-white/10" : "bg-surface"}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={c.logo} alt={c.name} className="max-h-12 max-w-full object-contain" />
                    </div>
                    <h3 className={`mt-5 font-heading text-base font-bold ${i === 1 ? "text-white" : "text-primary"}`}>{c.name}</h3>
                    <p className={`mt-2 flex-1 text-sm leading-relaxed ${i === 1 ? "text-white/70" : "text-slate-600"}`}>{c.role}</p>
                    {i === 1 && <span className="mt-4 w-fit rounded-full bg-accent px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-primary">Our Company</span>}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Core values */}
      <section className="bg-white py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeading eyebrow="Core Values" title="What We Stand On" />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {about.values.map((v: any, i: number) => (
              <Reveal key={v.title} delay={i * 0.08} variant="scale">
                <div className="h-full rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition-shadow hover:shadow-lg">
                  <p className="font-heading text-4xl font-bold text-accent/40">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="mt-4 font-heading text-lg font-bold text-primary">{v.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{v.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <StatsBand stats={about.stats} />

      {/* Timeline */}
      <section className="bg-white py-24 lg:py-32">
        <div className="mx-auto max-w-5xl px-5 lg:px-8">
          <SectionHeading eyebrow="Our Journey" title="Two Decades of Water Engineering" />
          <div className="relative mt-16">
            <div className="absolute bottom-0 left-4 top-0 w-0.5 bg-slate-200 lg:left-1/2 lg:-translate-x-1/2" />
            <div className="space-y-12">
              {about.timeline.map((t: any, i: number) => (
                <Reveal key={t.year} variant={i % 2 === 0 ? "left" : "right"}>
                  <div className={`relative flex gap-8 pl-12 lg:w-1/2 lg:pl-0 ${i % 2 === 0 ? "lg:pr-14 lg:text-right" : "lg:ml-auto lg:pl-14"}`}>
                    <span className={`absolute top-1 grid h-8 w-8 place-items-center rounded-full border-2 border-accent-deep bg-white left-0 ${i % 2 === 0 ? "lg:left-auto lg:-right-4" : "lg:-left-4"}`}>
                      <span className="h-2.5 w-2.5 rounded-full bg-accent-deep" />
                    </span>
                    <div>
                      <p className="font-heading text-2xl font-bold text-accent-deep">{t.year}</p>
                      <h3 className="mt-1 font-heading text-lg font-bold text-primary">{t.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.text}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="bg-surface py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeading eyebrow="Capabilities" title={about.capabilities.title} />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {about.capabilities.items.map((cap: string, i: number) => (
              <Reveal key={cap} delay={i * 0.05}>
                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-medium text-slate-700">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent/10">
                    <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-accent-deep" fill="none" strokeWidth="2.5">
                      <path d="m5 13 4 4 10-10" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  {cap}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CTABand />
    </>
  );
}
