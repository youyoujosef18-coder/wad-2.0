import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import { tr } from "@/lib/dictionary";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import ReferencesExplorer from "@/components/ReferencesExplorer";
import CTABand from "@/components/CTABand";

export const metadata: Metadata = { title: "References" };

export default async function ReferencesPage() {
  const locale = await getLocale();
  const t = (s: string) => tr(locale, s);
  const refs = getContent("references", locale);
  return (
    <>
      <PageHero {...refs.hero} />

      {/* Client logos wall */}
      {refs.clients && (
        <section className="bg-white py-16">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <Reveal className="text-center">
              <h2 className="font-heading text-2xl font-bold text-primary lg:text-3xl">{refs.clientsTitle || "They Trust Us"}</h2>
              <div className="mx-auto mt-3 h-1 w-16 rounded-full bg-accent" />
            </Reveal>
            <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
              {refs.clients.map((client: any, i: number) => (
                <Reveal key={client.name} delay={(i % 6) * 0.05} variant="scale">
                  <div className="group flex h-24 items-center justify-center rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md" title={client.name}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={client.logo}
                      alt={client.name}
                      className="max-h-14 max-w-full object-contain opacity-70 grayscale transition-all duration-300 group-hover:opacity-100 group-hover:grayscale-0"
                    />
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Certificates */}
      <section className="bg-white pb-16">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {refs.certificates.map((c: any, i: number) => (
              <Reveal key={c.title} delay={i * 0.07} variant="scale">
                <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-accent/10">
                    <svg viewBox="0 0 24 24" className="h-6 w-6 stroke-accent-deep" fill="none" strokeWidth="1.8">
                      <circle cx="12" cy="9" r="5.5" />
                      <path d="m8.5 13.5-1.5 7 5-2.5 5 2.5-1.5-7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <div>
                    <p className="font-heading font-bold text-primary">{c.title}</p>
                    <p className="text-xs text-slate-500">{c.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-surface py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <ReferencesExplorer items={refs.items} industries={refs.industries} countries={refs.countries} />

          {/* map placeholder */}
          <Reveal>
            <div className="relative mt-16 overflow-hidden rounded-[2rem] bg-primary p-10 text-center lg:p-16">
              <div className="grid-texture absolute inset-0" />
              <div className="relative">
                <p className="text-xs font-bold uppercase tracking-[0.3em] text-accent">{t("Global Footprint")}</p>
                <h2 className="mt-3 font-heading text-2xl font-bold text-white lg:text-3xl">
                  {t("Installations across {n}+ locations").replace("{n}", String(refs.countries.length))}
                </h2>
                <div className="mx-auto mt-8 flex max-w-2xl flex-wrap justify-center gap-3">
                  {refs.countries.map((c: string) => (
                    <span key={c} className="glass animate-float-slow rounded-full px-5 py-2 text-sm font-medium text-white/80" style={{ animationDelay: `${Math.random() * 3}s` }}>
                      {c}
                    </span>
                  ))}
                </div>
                <p className="mt-8 text-xs text-white/40">{t("Interactive map placeholder — connect a map provider from the admin panel")}</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <CTABand title="Join the Reference List" text="Hundreds of clients trusted us with their water. Your project could be the next success story." />
    </>
  );
}
