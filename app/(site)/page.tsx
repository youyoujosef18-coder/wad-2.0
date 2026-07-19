import Link from "next/link";
import { getContent } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import { tr } from "@/lib/dictionary";
import HeroVideoPlaceholder from "@/components/HeroVideoPlaceholder";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import StatsBand from "@/components/StatsBand";
import CTABand from "@/components/CTABand";
import ServiceIcon from "@/components/ServiceIcon";
import EquipmentSVG from "@/components/EquipmentSVG";

export default async function HomePage() {
  const locale = await getLocale();
  const t = (s: string) => tr(locale, s);
  const home = getContent("home", locale);
  const settings = getContent("settings", locale);
  const services = getContent("services", locale);
  const projects = getContent("projects", locale);

  const featuredServices = home.servicesSection.featured
    .map((slug: string) => services.items.find((s: any) => s.slug === slug))
    .filter(Boolean);
  const featuredProjects = home.projectsSection.featured
    .map((slug: string) => projects.items.find((p: any) => p.slug === slug))
    .filter(Boolean);

  const btnStyles: Record<string, string> = {
    primary: "btn-liquid bg-accent text-primary hover:scale-105",
    glass: "glass text-white hover:bg-white/15",
    outline: "border border-white/30 text-white hover:border-accent hover:text-accent",
  };

  return (
    <>
      {/* ================================ HERO ================================ */}
      {/* When a hero video is configured, the persistent layout-level video
          shows through this transparent section (and keeps playing across
          pages). The animated canvas placeholder only renders without one. */}
      <section className="relative flex min-h-screen items-center justify-center">
        {!settings.hero.videoUrl && <HeroVideoPlaceholder posterUrl={settings.hero.posterUrl} />}
        <div className="relative z-10 mx-auto max-w-5xl px-5 pb-24 pt-36 text-center">
          <Reveal variant="fade">
            <p className="mx-auto w-fit rounded-full border border-white/20 bg-white/5 px-5 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-accent backdrop-blur">
              {t("Industrial · Commercial · Municipal")}
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <h1 className="mt-8 text-4xl font-bold leading-[1.05] text-white sm:text-6xl lg:text-7xl">
              {home.hero.headline}
            </h1>
          </Reveal>
          <Reveal delay={0.3}>
            <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-white/75 lg:text-xl">
              {home.hero.subheading}
            </p>
          </Reveal>
          <Reveal delay={0.45}>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              {home.hero.buttons.map((btn: any) => (
                <Link
                  key={btn.href}
                  href={btn.href}
                  className={`rounded-full px-8 py-4 font-heading text-sm font-bold uppercase tracking-wider transition-all ${btnStyles[btn.style] ?? btnStyles.outline}`}
                >
                  {btn.label}
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
        {/* scroll indicator */}
        <div className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2">
          <div className="flex h-12 w-7 items-start justify-center rounded-full border-2 border-white/30 p-1.5">
            <span className="animate-scroll-dot h-2 w-1.5 rounded-full bg-accent" />
          </div>
        </div>
      </section>

      {/* ============================ INTRO / ABOUT =========================== */}
      <section className="bg-white py-24 lg:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 lg:grid-cols-2 lg:gap-24 lg:px-8">
          <Reveal variant="left">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent-deep">{home.intro.eyebrow}</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight text-primary sm:text-4xl lg:text-[2.75rem]">
              {home.intro.title}
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-slate-600">{home.intro.text}</p>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {home.intro.points.map((point: string) => (
                <li key={point} className="flex items-center gap-3 text-sm font-medium text-slate-700">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent/15">
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 stroke-accent-deep" fill="none" strokeWidth="3">
                      <path d="m5 13 4 4 10-10" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  {point}
                </li>
              ))}
            </ul>
            <Link
              href="/about"
              className="mt-10 inline-flex items-center gap-2 font-heading text-sm font-bold uppercase tracking-wider text-accent-deep transition-colors hover:text-primary"
            >
              {t("More about us")}
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </Reveal>
          <Reveal variant="right" className="relative">
            <div className="relative overflow-hidden rounded-[2rem] bg-primary p-8 shadow-2xl shadow-primary/30">
              <div className="grid-texture absolute inset-0" />
              <div className="relative aspect-square">
                <EquipmentSVG type="membrane" waterColor="clear" />
              </div>
              <p className="relative mt-2 text-center font-mono text-xs uppercase tracking-widest text-white/40">
                {t("Reverse osmosis — live schematic")}
              </p>
            </div>
            <div className="glass-light absolute -bottom-6 -left-6 hidden rounded-2xl px-6 py-4 shadow-xl lg:block">
              <p className="font-heading text-2xl font-bold text-primary">99.7%</p>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{t("Salt rejection")}</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ================================ STATS =============================== */}
      <StatsBand stats={home.stats} />

      {/* ============================== SERVICES ============================== */}
      <section className="bg-surface py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeading
            eyebrow={home.servicesSection.eyebrow}
            title={home.servicesSection.title}
            text={home.servicesSection.text}
          />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((service: any, i: number) => (
              <Reveal key={service.slug} delay={i * 0.08}>
                <Link
                  href={`/services/${service.slug}`}
                  className="group flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition-all hover:-translate-y-1.5 hover:border-accent/50 hover:shadow-xl"
                >
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary text-accent transition-colors group-hover:bg-accent group-hover:text-primary">
                    <ServiceIcon name={service.icon} className="h-7 w-7" />
                  </span>
                  <h3 className="mt-6 font-heading text-xl font-bold text-primary">{service.title}</h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">{service.short}</p>
                  <span className="mt-6 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent-deep">
                    {t("Learn more")}
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-12 text-center">
            <Link
              href="/services"
              className="inline-block rounded-full border-2 border-primary px-8 py-3.5 font-heading text-sm font-bold uppercase tracking-wider text-primary transition-all hover:bg-primary hover:text-white"
            >
              {t("View all services")}
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ======================== RO DEMO TEASER ============================= */}
      <section className="relative overflow-hidden bg-primary py-24 lg:py-32">
        <div className="grid-texture absolute inset-0" />
        <div className="absolute -left-24 top-0 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 lg:grid-cols-2 lg:gap-20 lg:px-8">
          <Reveal variant="left">
            <div className="glass rounded-[2rem] p-8">
              <div className="aspect-[5/4]">
                <EquipmentSVG type="uv" waterColor="pure" />
              </div>
            </div>
          </Reveal>
          <Reveal variant="right">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent">{home.technologySection.eyebrow}</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-[2.75rem]">
              {home.technologySection.title}
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-white/70">{home.technologySection.text}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {[t("14 animated stages"), t("Live TDS meter"), t("Specs & maintenance"), t("Fully interactive")].map((chip) => (
                <span key={chip} className="rounded-full border border-accent/25 bg-accent/10 px-4 py-1.5 text-xs font-semibold text-accent">
                  {chip}
                </span>
              ))}
            </div>
            <Link
              href={home.technologySection.ctaHref}
              className="btn-liquid mt-10 inline-block rounded-full bg-accent px-9 py-4 font-heading text-sm font-bold uppercase tracking-wider text-primary transition-transform hover:scale-105"
            >
              {home.technologySection.ctaLabel}
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ============================== PROJECTS ============================== */}
      <section className="bg-white py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeading
            eyebrow={home.projectsSection.eyebrow}
            title={home.projectsSection.title}
            text={home.projectsSection.text}
          />
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {featuredProjects.map((project: any, i: number) => (
              <Reveal key={project.slug} delay={i * 0.08}>
                <Link
                  href={`/projects/${project.slug}`}
                  className="group relative block aspect-[3/4] overflow-hidden rounded-3xl bg-primary shadow-lg"
                >
                  <div
                    className="absolute inset-0 transition-transform duration-700 group-hover:scale-110"
                    style={{ background: `linear-gradient(160deg, hsl(${205 + i * 15} 60% 20%), hsl(${190 + i * 15} 55% 38%))` }}
                  />
                  <div className="grid-texture absolute inset-0 opacity-60" />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <p className="text-xs font-bold uppercase tracking-wider text-accent">{project.category}</p>
                    <h3 className="mt-2 font-heading text-lg font-bold leading-snug text-white">{project.title}</h3>
                    <p className="mt-2 font-mono text-xs text-white/60">{project.capacity}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-12 text-center">
            <Link
              href="/projects"
              className="inline-block rounded-full border-2 border-primary px-8 py-3.5 font-heading text-sm font-bold uppercase tracking-wider text-primary transition-all hover:bg-primary hover:text-white"
            >
              {t("Explore all projects")}
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ================================ TRUST =============================== */}
      <section className="bg-surface py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeading eyebrow={home.trustSection.eyebrow} title={home.trustSection.title} />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {home.trustSection.items.map((item: any, i: number) => (
              <Reveal key={item.title} delay={i * 0.08} variant="scale">
                <div className="h-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm transition-shadow hover:shadow-lg">
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-accent/10 text-accent-deep">
                    <ServiceIcon name={item.icon} className="h-7 w-7" />
                  </span>
                  <h3 className="mt-5 font-heading text-lg font-bold text-primary">{item.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================================= CTA ================================ */}
      <CTABand {...home.cta} buttonLabel={home.cta.buttonLabel} buttonHref={home.cta.buttonHref} />
    </>
  );
}
