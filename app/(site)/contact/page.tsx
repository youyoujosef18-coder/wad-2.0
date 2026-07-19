import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import { tr } from "@/lib/dictionary";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import LeadForm from "@/components/LeadForm";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage() {
  const locale = await getLocale();
  const t = (s: string) => tr(locale, s);
  const settings = getContent("settings", locale);
  const { contact } = settings;

  const channels = [
    { label: t("Phone"), value: contact.phone, href: `tel:${contact.phone}`, icon: "M4 5a2 2 0 0 1 2-2h1.6a1 1 0 0 1 1 .76l.9 3.6a1 1 0 0 1-.55 1.13l-1.5.75a12.5 12.5 0 0 0 5.31 5.31l.75-1.5a1 1 0 0 1 1.13-.55l3.6.9a1 1 0 0 1 .76 1V18a2 2 0 0 1-2 2h-1C9.72 20 4 14.28 4 7V5Z" },
    { label: t("Email"), value: contact.email, href: `mailto:${contact.email}`, icon: "M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm2 0 7 5.5L19 7" },
    { label: t("WhatsApp"), value: contact.whatsapp, href: "#", icon: "M12 3a9 9 0 0 0-7.8 13.5L3 21l4.65-1.16A9 9 0 1 0 12 3Zm4 12.5c-.25.7-1.45 1.35-2 1.4-.55.06-1.05.3-3.5-.75s-4-3.65-4.15-3.85c-.15-.2-1.2-1.6-1.2-3.05 0-1.45.75-2.15 1-2.45" },
    { label: t("Business Hours"), value: contact.hours, href: undefined, icon: "M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" },
  ];

  return (
    <>
      <PageHero
        eyebrow={t("Contact")}
        title={t("Talk to a Water Engineer")}
        text={t("Whether it's a question, a breakdown or a billion-liter project — the right person will read your message.")}
      />

      <section className="bg-white py-20 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 lg:grid-cols-5 lg:px-8">
          {/* Left: channels + departments + map */}
          <div className="space-y-8 lg:col-span-2">
            <Reveal>
              <div className="grid gap-4 sm:grid-cols-2">
                {channels.map((ch) => (
                  <div key={ch.label} className="rounded-2xl border border-slate-200 p-5">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent/10">
                      <svg viewBox="0 0 24 24" className="h-5 w-5 stroke-accent-deep" fill="none" strokeWidth="1.8">
                        <path d={ch.icon} strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    <p className="mt-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">{ch.label}</p>
                    {ch.href ? (
                      <a href={ch.href} className="mt-1 block text-sm font-semibold text-primary hover:text-accent-deep">{ch.value}</a>
                    ) : (
                      <p className="mt-1 text-sm font-semibold text-primary">{ch.value}</p>
                    )}
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="rounded-3xl bg-primary p-7">
                <h3 className="font-heading text-lg font-bold text-white">{t("Departments")}</h3>
                <div className="mt-5 space-y-4">
                  {contact.departments.map((d: any) => (
                    <div key={d.name} className="flex items-center justify-between gap-4 border-b border-white/10 pb-4 last:border-0 last:pb-0">
                      <div>
                        <p className="text-sm font-semibold text-white">{d.name}</p>
                        <a href={`mailto:${d.email}`} className="text-xs text-white/60 hover:text-accent">{d.email}</a>
                      </div>
                      <a href={`tel:${d.phone}`} className="font-mono text-xs text-accent">{d.phone}</a>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            {/* Google Maps */}
            <Reveal delay={0.15}>
              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-surface shadow-sm">
                {contact.mapEmbed ? (
                  <iframe
                    src={contact.mapEmbed}
                    title={`${contact.address} — map`}
                    className="aspect-[4/3] w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                ) : (
                  <div className="relative aspect-[4/3]">
                    <div className="absolute inset-0" style={{ backgroundImage: "linear-gradient(#e2e8f0 1px, transparent 1px), linear-gradient(90deg, #e2e8f0 1px, transparent 1px)", backgroundSize: "36px 36px" }} />
                    <p className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-sm font-semibold text-slate-600">{contact.address}</p>
                  </div>
                )}
                <a
                  href={contact.mapLink || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 px-5 py-4 text-sm font-medium text-slate-700 transition-colors hover:text-accent-deep"
                >
                  <span className="flex items-center gap-2">
                    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-accent-deep">
                      <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5Z" />
                    </svg>
                    {contact.address}
                  </span>
                  <span className="shrink-0 text-xs font-bold uppercase tracking-wider">{t("Open in Maps")} →</span>
                </a>
              </div>
            </Reveal>
          </div>

          {/* Right: big form */}
          <Reveal variant="right" className="lg:col-span-3">
            <div className="rounded-[2rem] border border-slate-200 bg-surface p-8 shadow-sm lg:p-10">
              <LeadForm type="contact" />
              <p className="mt-6 text-xs text-slate-400">
                {t("Attachments (water analysis, drawings, photos) can be sent by replying to our confirmation email — or ask us for an upload link.")}
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
