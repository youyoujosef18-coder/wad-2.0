import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import { tr } from "@/lib/dictionary";
import PageHero from "@/components/PageHero";
import ProjectsGrid from "@/components/ProjectsGrid";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import ServiceIcon from "@/components/ServiceIcon";
import CTABand from "@/components/CTABand";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const locale = await getLocale();
  const t = (s: string) => tr(locale, s);
  const projects = getContent("projects", locale);
  const expertise = projects.expertise;

  return (
    <>
      <PageHero {...projects.hero} />

      {/* Expertise families */}
      {expertise && (
        <section className="bg-white py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHeading eyebrow={expertise.eyebrow} title={expertise.title} text={expertise.text} />
            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {expertise.families.map((fam: any, i: number) => (
                <Reveal key={fam.title} delay={(i % 3) * 0.08}>
                  <div className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-1.5 hover:shadow-xl">
                    <div className="relative aspect-[16/10] overflow-hidden bg-primary">
                      {fam.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={fam.image} alt={fam.title} className="h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-105" />
                      ) : (
                        <div className="grid-texture absolute inset-0" />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/30 to-transparent" />
                      <span className="absolute left-4 top-4 rounded-full bg-black/40 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-accent backdrop-blur">
                        {fam.domain}
                      </span>
                      <span className="absolute bottom-4 left-4 grid h-11 w-11 place-items-center rounded-2xl bg-accent text-primary">
                        <ServiceIcon name={fam.icon} className="h-5 w-5" />
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="font-heading text-lg font-bold text-primary">{fam.title}</h3>
                      <ul className="mt-4 space-y-2.5">
                        {fam.items.map((it: string) => (
                          <li key={it} className="flex items-start gap-2.5 text-sm text-slate-600">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-deep" />
                            {it}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="bg-surface py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeading eyebrow={t("Track Record")} title={t("Selected Projects")} text={t("Filter by sector — every project is a station or installation in service.")} />
          <div className="mt-12">
            <ProjectsGrid projects={projects.items} categories={projects.categories} />
          </div>
        </div>
      </section>
      <CTABand title="Your Project Could Be Next" text="From concept to commissioning — let's talk about what you're building." />
    </>
  );
}
