import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import { tr } from "@/lib/dictionary";
import Reveal from "@/components/Reveal";
import ServiceIcon from "@/components/ServiceIcon";
import CTABand from "@/components/CTABand";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const page = getContent("technologies", locale).pages.find((p: any) => p.slug === slug);
  return { title: page ? `${page.title} — Technology` : "Technology", description: page?.tagline };
}

export default async function TechnologyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = await getLocale();
  const t = (s: string) => tr(locale, s);
  const tech = getContent("technologies", locale);
  const page = tech.pages.find((p: any) => p.slug === slug);
  if (!page) notFound();

  const others = tech.pages.filter((p: any) => p.slug !== slug).slice(0, 3);

  return (
    <>
      <section className="relative overflow-hidden bg-primary pb-20 pt-36 lg:pt-44">
        <div className="grid-texture absolute inset-0" />
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
          <Reveal>
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-white/50">
              <Link href="/technologies" className="hover:text-accent">{t("Technologies")}</Link>
              <span>/</span>
              <span className="text-accent">{t("Education")}</span>
            </div>
            <div className="mt-6 flex items-start gap-5">
              <span className="hidden h-16 w-16 shrink-0 place-items-center rounded-2xl bg-accent/15 text-accent ring-1 ring-accent/40 sm:grid">
                <ServiceIcon name={page.icon} className="h-8 w-8" />
              </span>
              <div>
                <h1 className="text-4xl font-bold leading-tight text-white sm:text-5xl">{page.title}</h1>
                <p className="mt-4 max-w-2xl text-lg italic text-white/70">“{page.tagline}”</p>
              </div>
            </div>
          </Reveal>
          {/* animated stats */}
          <Reveal delay={0.2}>
            <div className="mt-12 grid max-w-2xl grid-cols-3 gap-4">
              {page.stats.map((s: any) => (
                <div key={s.label} className="glass rounded-2xl px-5 py-4 text-center">
                  <p className="font-heading text-xl font-bold text-accent lg:text-2xl">{s.value}</p>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-white/50">{s.label}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-4xl px-5 lg:px-8">
          <Reveal>
            <h2 className="font-heading text-2xl font-bold text-primary">{t("How It Works")}</h2>
            <p className="mt-5 text-lg leading-relaxed text-slate-600">{page.how}</p>
          </Reveal>

          <div className="mt-12 grid gap-8 sm:grid-cols-2">
            <Reveal>
              <div className="h-full rounded-3xl bg-primary p-8">
                <h3 className="flex items-center gap-2 font-heading text-lg font-bold text-white">
                  <svg viewBox="0 0 24 24" className="h-5 w-5 stroke-accent" fill="none" strokeWidth="2.5">
                    <path d="m5 13 4 4 10-10" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {t("What it removes")}
                </h3>
                <ul className="mt-5 space-y-3">
                  {page.removes.map((r: string) => (
                    <li key={r} className="flex items-start gap-3 text-sm text-white/80">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="h-full rounded-3xl bg-surface p-8">
                <h3 className="flex items-center gap-2 font-heading text-lg font-bold text-primary">
                  <svg viewBox="0 0 24 24" className="h-5 w-5 stroke-slate-400" fill="none" strokeWidth="2.5">
                    <path d="M5 12h14" strokeLinecap="round" />
                  </svg>
                  {t("What passes through")}
                </h3>
                <ul className="mt-5 space-y-3">
                  {page.keeps.map((k: string) => (
                    <li key={k} className="flex items-start gap-3 text-sm text-slate-700">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                      {k}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>

          <Reveal>
            <div className="mt-12 flex items-start gap-4 rounded-3xl border border-accent/30 bg-accent/5 p-7">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent/15 text-lg">💡</span>
              <div>
                <p className="font-heading text-sm font-bold uppercase tracking-wider text-accent-deep">{t("Did you know?")}</p>
                <p className="mt-2 leading-relaxed text-slate-700">{page.funFact}</p>
              </div>
            </div>
          </Reveal>

          {/* Related tech */}
          <Reveal>
            <h2 className="mt-16 font-heading text-2xl font-bold text-primary">{t("Keep Learning")}</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {others.map((o: any) => (
                <Link key={o.slug} href={`/technologies/${o.slug}`} className="group rounded-2xl border border-slate-200 p-5 transition-all hover:border-accent/50 hover:shadow-lg">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-accent">
                    <ServiceIcon name={o.icon} className="h-5 w-5" />
                  </span>
                  <p className="mt-3 font-heading text-sm font-bold text-primary group-hover:text-accent-deep">{o.title}</p>
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <CTABand title={`${t("Need")} ${page.title} ${t("for Your Application?")}`} text={t("Our engineers will size and design the right system from your actual water analysis.")} />
    </>
  );
}
