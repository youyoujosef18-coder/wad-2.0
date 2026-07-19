import type { Metadata } from "next";
import Link from "next/link";
import { getContent } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import { tr } from "@/lib/dictionary";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import ServiceIcon from "@/components/ServiceIcon";
import CTABand from "@/components/CTABand";

export const metadata: Metadata = { title: "Water Treatment Technologies" };

export default async function TechnologiesPage() {
  const locale = await getLocale();
  const t = (s: string) => tr(locale, s);
  const tech = getContent("technologies", locale);

  return (
    <>
      <PageHero {...tech.hero} />

      {/* RO demo banner */}
      <section className="bg-surface py-16">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <Reveal>
            <Link
              href="/technologies/ro-demonstration"
              className="group relative block overflow-hidden rounded-[2rem] bg-primary p-10 shadow-2xl shadow-primary/30 lg:p-14"
            >
              <div className="grid-texture absolute inset-0" />
              <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-accent/15 blur-3xl transition-transform duration-700 group-hover:scale-125" />
              <div className="relative flex flex-col items-start gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.3em] text-accent">{t("Featured · Interactive")}</p>
                  <h2 className="mt-3 font-heading text-3xl font-bold text-white lg:text-4xl">
                    {t("Reverse Osmosis Demonstration")}
                  </h2>
                  <p className="mt-3 max-w-xl text-white/70">
                    {t("Follow a drop of water through all 14 stages of a complete RO plant — animated equipment, live TDS meter, specs and maintenance for every component.")}
                  </p>
                </div>
                <span className="btn-liquid shrink-0 rounded-full bg-accent px-8 py-4 font-heading text-sm font-bold uppercase tracking-wider text-primary transition-transform group-hover:scale-105">
                  {t("Start the Journey")}
                </span>
              </div>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Technology education cards */}
      <section className="bg-surface pb-24 pt-4">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {tech.pages.map((page: any, i: number) => (
              <Reveal key={page.slug} delay={(i % 3) * 0.08}>
                <Link
                  href={`/technologies/${page.slug}`}
                  className="group flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition-all hover:-translate-y-1.5 hover:border-accent/50 hover:shadow-xl"
                >
                  <div className="flex items-center justify-between">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary text-accent transition-colors group-hover:bg-accent group-hover:text-primary">
                      <ServiceIcon name={page.icon} className="h-6 w-6" />
                    </span>
                    <span className="rounded-full bg-surface px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                      {t("Learn")}
                    </span>
                  </div>
                  <h3 className="mt-5 font-heading text-xl font-bold text-primary">{page.title}</h3>
                  <p className="mt-2 flex-1 text-sm italic leading-relaxed text-slate-500">“{page.tagline}”</p>
                  <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1.5">
                    {page.stats.slice(0, 2).map((s: any) => (
                      <p key={s.label} className="text-xs text-slate-500">
                        <span className="font-mono font-bold text-accent-deep">{s.value}</span> {s.label.toLowerCase()}
                      </p>
                    ))}
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CTABand
        title="Want This Knowledge Applied to Your Water?"
        text="Our engineers turn these technologies into working plants, sized precisely for your application."
      />
    </>
  );
}
