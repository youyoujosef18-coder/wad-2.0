import type { Metadata } from "next";
import Link from "next/link";
import { getContent } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import ServiceIcon from "@/components/ServiceIcon";
import CTABand from "@/components/CTABand";

export const metadata: Metadata = { title: "Services" };

export default async function ServicesPage() {
  const locale = await getLocale();
  const services = getContent("services", locale);

  return (
    <>
      <PageHero {...services.hero} />
      <section className="bg-surface py-20 lg:py-28">
        <div className="mx-auto max-w-7xl space-y-20 px-5 lg:px-8">
          {services.categories.map((category: string) => {
            const items = services.items.filter((s: any) => s.category === category);
            if (!items.length) return null;
            return (
              <div key={category}>
                <Reveal>
                  <h2 className="font-heading text-2xl font-bold text-primary lg:text-3xl">{category}</h2>
                  <div className="mt-3 h-1 w-16 rounded-full bg-accent" />
                </Reveal>
                <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {items.map((service: any, i: number) => (
                    <Reveal key={service.slug} delay={i * 0.06}>
                      <Link
                        href={`/services/${service.slug}`}
                        className="group flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition-all hover:-translate-y-1.5 hover:border-accent/50 hover:shadow-xl"
                      >
                        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary text-accent transition-colors group-hover:bg-accent group-hover:text-primary">
                          <ServiceIcon name={service.icon} className="h-6 w-6" />
                        </span>
                        <h3 className="mt-5 font-heading text-lg font-bold text-primary">{service.title}</h3>
                        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">{service.short}</p>
                        <span className="mt-5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent-deep">
                          Details
                          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </span>
                      </Link>
                    </Reveal>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
      <CTABand />
    </>
  );
}
