import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import { tr } from "@/lib/dictionary";
import Reveal from "@/components/Reveal";
import ServiceIcon from "@/components/ServiceIcon";
import FAQAccordion from "@/components/FAQAccordion";
import LeadForm from "@/components/LeadForm";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const service = getContent("services", locale).items.find((s: any) => s.slug === slug);
  return { title: service?.title ?? "Service", description: service?.short };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = await getLocale();
  const t = (s: string) => tr(locale, s);
  const services = getContent("services", locale);
  const service = services.items.find((s: any) => s.slug === slug);
  if (!service) notFound();

  const related = service.related
    .map((r: string) => services.items.find((s: any) => s.slug === r))
    .filter(Boolean);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-primary pb-20 pt-36 lg:pb-24 lg:pt-44">
        <div className="grid-texture absolute inset-0" />
        <div className="absolute -right-32 -top-24 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
          <Reveal>
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-white/50">
              <Link href="/services" className="hover:text-accent">{t("Services")}</Link>
              <span>/</span>
              <span className="text-accent">{service.category}</span>
            </div>
            <div className="mt-6 flex items-start gap-5">
              <span className="hidden h-16 w-16 shrink-0 place-items-center rounded-2xl bg-accent/15 text-accent ring-1 ring-accent/40 sm:grid">
                <ServiceIcon name={service.icon} className="h-8 w-8" />
              </span>
              <div>
                <h1 className="text-4xl font-bold leading-tight text-white sm:text-5xl">{service.title}</h1>
                <p className="mt-4 max-w-2xl text-lg text-white/70">{service.short}</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-white py-20 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 lg:grid-cols-3 lg:px-8">
          <div className="space-y-14 lg:col-span-2">
            {/* Overview */}
            <Reveal>
              <h2 className="font-heading text-2xl font-bold text-primary">{t("Overview")}</h2>
              <p className="mt-5 text-lg leading-relaxed text-slate-600">{service.overview}</p>
            </Reveal>

            {/* Applications & Advantages */}
            <div className="grid gap-8 sm:grid-cols-2">
              <Reveal>
                <div className="h-full rounded-3xl bg-surface p-8">
                  <h3 className="font-heading text-lg font-bold text-primary">{t("Applications")}</h3>
                  <ul className="mt-5 space-y-3">
                    {service.applications.map((a: string) => (
                      <li key={a} className="flex items-start gap-3 text-sm text-slate-700">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-deep" />
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
              <Reveal delay={0.1}>
                <div className="h-full rounded-3xl bg-primary p-8">
                  <h3 className="font-heading text-lg font-bold text-white">{t("Advantages")}</h3>
                  <ul className="mt-5 space-y-3">
                    {service.advantages.map((a: string) => (
                      <li key={a} className="flex items-start gap-3 text-sm text-white/80">
                        <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0 stroke-accent" fill="none" strokeWidth="2.5">
                          <path d="m5 13 4 4 10-10" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </div>

            {/* FAQ */}
            <Reveal>
              <h2 className="font-heading text-2xl font-bold text-primary">{t("Frequently Asked Questions")}</h2>
              <div className="mt-6">
                <FAQAccordion items={service.faqs} />
              </div>
            </Reveal>

            {/* Related */}
            <Reveal>
              <h2 className="font-heading text-2xl font-bold text-primary">{t("Related Services")}</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {related.map((r: any) => (
                  <Link
                    key={r.slug}
                    href={`/services/${r.slug}`}
                    className="group rounded-2xl border border-slate-200 p-5 transition-all hover:border-accent/50 hover:shadow-lg"
                  >
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-accent">
                      <ServiceIcon name={r.icon} className="h-5 w-5" />
                    </span>
                    <p className="mt-3 font-heading text-sm font-bold text-primary group-hover:text-accent-deep">{r.title}</p>
                  </Link>
                ))}
              </div>
            </Reveal>
          </div>

          {/* Sidebar: lead form + downloads */}
          <div className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <Reveal variant="right">
              <div className="rounded-3xl border border-slate-200 bg-surface p-7 shadow-sm">
                <LeadForm type="quote" service={service.title} compact title={`${t("Enquire about")} ${service.title}`} />
              </div>
            </Reveal>
            <Reveal variant="right" delay={0.1}>
              <div className="rounded-3xl border border-slate-200 p-7">
                <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-primary">{t("Downloads")}</h3>
                {[t("Technical Brochure (PDF)"), t("Reference List (PDF)")].map((d) => (
                  <Link
                    key={d}
                    href="/quote"
                    className="mt-4 flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:border-accent-deep hover:text-accent-deep"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {d}
                  </Link>
                ))}
                <p className="mt-3 text-xs text-slate-400">{t("Datasheets are sent after a short request — this feeds the lead manager.")}</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
