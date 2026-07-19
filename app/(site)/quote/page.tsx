import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import { tr } from "@/lib/dictionary";
import Reveal from "@/components/Reveal";
import LeadForm from "@/components/LeadForm";

export const metadata: Metadata = { title: "Request a Quote" };

const OTHER_FORMS = [
  { type: "maintenance", title: "Maintenance Request", text: "Existing plant needs service or repair" },
  { type: "consultation", title: "Technical Consultation", text: "Engineering advice, audits, troubleshooting" },
  { type: "distributor", title: "Distributor Request", text: "Represent our products in your market" },
  { type: "partnership", title: "Partnership", text: "EPC, OEM or technology partnerships" },
];

export default async function QuotePage() {
  const locale = await getLocale();
  const t = (s: string) => tr(locale, s);
  getContent("settings", locale);
  return (
    <>
      <section className="relative overflow-hidden bg-primary pb-16 pt-36 lg:pt-44">
        <div className="grid-texture absolute inset-0" />
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-accent">{t("Request a Quote")}</p>
            <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
              {t("Tell Us About Your Water. We'll Engineer the Answer.")}
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-white/70">
              {t("The more you can share — water source, analysis, required capacity and quality — the more precise our first proposal will be. Response within 48 hours.")}
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-surface py-20">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 lg:grid-cols-3 lg:px-8">
          <Reveal className="lg:col-span-2">
            <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm lg:p-10">
              <LeadForm type="quote" />
              <p className="mt-6 text-xs text-slate-400">
                {t("Have a water analysis or drawings? Mention it in your message — we'll send a secure upload link with our reply.")}
              </p>
            </div>
          </Reveal>

          <div className="space-y-5">
            <Reveal variant="right">
              <div className="rounded-3xl bg-primary p-7">
                <h3 className="font-heading text-lg font-bold text-white">{t("What happens next?")}</h3>
                <ol className="mt-5 space-y-4">
                  {[
                    t("An engineer reviews your requirement — not a sales bot."),
                    t("We come back with clarifying questions or a budget proposal within 48 hours."),
                    t("A detailed technical + commercial offer follows, with process design basis."),
                  ].map((step, i) => (
                    <li key={i} className="flex gap-4 text-sm text-white/80">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent/15 font-heading text-xs font-bold text-accent">
                        {i + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            </Reveal>

            {OTHER_FORMS.map((f, i) => (
              <Reveal key={f.type} variant="right" delay={0.05 * (i + 1)}>
                <details className="group rounded-3xl border border-slate-200 bg-white transition-shadow open:shadow-lg">
                  <summary className="cursor-pointer list-none px-6 py-5">
                    <p className="flex items-center justify-between font-heading text-sm font-bold text-primary">
                      {t(f.title)}
                      <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-slate-400 transition-transform group-open:rotate-45" fill="none" strokeWidth="2">
                        <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                      </svg>
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{t(f.text)}</p>
                  </summary>
                  <div className="border-t border-slate-100 p-6">
                    <LeadForm type={f.type} compact title="" />
                  </div>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
