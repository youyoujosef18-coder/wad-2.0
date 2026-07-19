import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import { tr } from "@/lib/dictionary";
import Reveal from "@/components/Reveal";
import LeadForm from "@/components/LeadForm";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const project = getContent("projects", locale).items.find((p: any) => p.slug === slug);
  return { title: project?.title ?? "Project", description: project?.summary };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = await getLocale();
  const t = (s: string) => tr(locale, s);
  const projects = getContent("projects", locale);
  const project = projects.items.find((p: any) => p.slug === slug);
  if (!project) notFound();

  const facts = [
    { label: t("Location"), value: project.location },
    { label: t("Capacity"), value: project.capacity },
    { label: project.status ? t("Status") : t("Year"), value: project.status || project.year },
    { label: t("Sector"), value: project.category },
  ];

  return (
    <>
      <section className="relative overflow-hidden bg-primary pb-20 pt-36 lg:pt-44">
        <div className="grid-texture absolute inset-0" />
        <div className="absolute -right-32 -top-24 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
          <Reveal>
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-white/50">
              <Link href="/projects" className="hover:text-accent">{t("Projects")}</Link>
              <span>/</span>
              <span className="text-accent">{project.category}</span>
            </div>
            <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-tight text-white sm:text-5xl">{project.title}</h1>
            <p className="mt-4 max-w-2xl text-lg text-white/70">{project.summary}</p>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="mt-12 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
              {facts.map((f) => (
                <div key={f.label} className="glass rounded-2xl px-5 py-4">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/50">{f.label}</p>
                  <p className="mt-1.5 font-heading text-sm font-bold text-white">{f.value}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 lg:grid-cols-3 lg:px-8">
          <div className="space-y-12 lg:col-span-2">
            {/* project image */}
            <Reveal>
              {project.image ? (
                <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-slate-200 bg-primary shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={project.image} alt={project.title} className="h-full w-full object-cover" />
                  <span className="absolute left-4 top-4 rounded-full bg-black/45 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                    {project.category}
                  </span>
                </div>
              ) : (
                <div className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-primary-light">
                  <div className="grid-texture absolute inset-0 opacity-50" />
                  <svg viewBox="0 0 24 24" className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 fill-white/15">
                    <path d="M12 2.5c3.5 4.5 6.5 8 6.5 11.5a6.5 6.5 0 1 1-13 0C5.5 10.5 8.5 7 12 2.5Z" />
                  </svg>
                </div>
              )}
            </Reveal>

            {/* expertise */}
            {project.expertise && (
              <Reveal>
                <h2 className="font-heading text-2xl font-bold text-primary">{t("Expertise Applied")}</h2>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  {project.expertise.map((e: string) => (
                    <span key={e} className="rounded-full border border-accent-deep/30 bg-accent/10 px-4 py-2 text-sm font-semibold text-accent-deep">
                      {e}
                    </span>
                  ))}
                </div>
              </Reveal>
            )}

            <Reveal>
              <h2 className="font-heading text-2xl font-bold text-primary">{t("Project Description")}</h2>
              <p className="mt-4 text-lg leading-relaxed text-slate-600">{project.description}</p>
            </Reveal>

            <div className="grid gap-8 sm:grid-cols-2">
              <Reveal>
                <div className="h-full rounded-3xl bg-surface p-8">
                  <h3 className="font-heading text-lg font-bold text-primary">{t("Services Provided")}</h3>
                  <ul className="mt-5 space-y-3">
                    {project.services.map((s: string) => (
                      <li key={s} className="flex items-start gap-3 text-sm text-slate-700">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-deep" />
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
              <Reveal delay={0.1}>
                <div className="h-full rounded-3xl bg-primary p-8">
                  <h3 className="font-heading text-lg font-bold text-white">{t("Technologies Used")}</h3>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {project.technologies.map((t: string) => (
                      <span key={t} className="rounded-full border border-accent/25 bg-accent/10 px-3.5 py-1.5 text-xs font-semibold text-accent">
                        {t}
                      </span>
                    ))}
                  </div>
                  <h3 className="mt-8 font-heading text-lg font-bold text-white">{t("Key Equipment")}</h3>
                  <ul className="mt-4 space-y-2.5">
                    {project.equipment.map((e: string) => (
                      <li key={e} className="flex items-start gap-3 text-sm text-white/80">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                        {e}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </div>
          </div>

          <div className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <Reveal variant="right">
              <div className="rounded-3xl border border-slate-200 p-7 text-center">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{t("Client")}</p>
                {project.clientLogo ? (
                  <div className="mx-auto mt-4 flex h-20 w-full items-center justify-center rounded-2xl bg-white px-4 ring-1 ring-slate-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={project.clientLogo} alt={project.client} className="max-h-14 max-w-full object-contain" />
                  </div>
                ) : (
                  <div className="mx-auto mt-4 grid h-20 w-20 place-items-center rounded-2xl bg-surface font-heading text-xl font-bold text-accent-deep ring-1 ring-slate-200">
                    {project.client.split(" ").map((w: string) => w[0]).slice(0, 2).join("")}
                  </div>
                )}
                <p className="mt-3 font-heading font-bold text-primary">{project.client}</p>
                {project.status && <p className="mt-1 text-xs text-accent-deep">{project.status}</p>}
              </div>
            </Reveal>
            <Reveal variant="right" delay={0.05}>
              <div className="rounded-3xl border border-slate-200 p-7">
                <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-primary">{t("Case Study")}</h3>
                <Link href="/quote" className="mt-4 flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:border-accent-deep hover:text-accent-deep">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {t("Download PDF")}
                </Link>
              </div>
            </Reveal>
            <Reveal variant="right" delay={0.1}>
              <div className="rounded-3xl border border-slate-200 bg-surface p-7 shadow-sm">
                <LeadForm type="quote" service={project.category} compact title={t("Discuss a similar project")} />
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
