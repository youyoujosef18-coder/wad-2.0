import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import { tr } from "@/lib/dictionary";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default async function TermsPage() {
  const locale = await getLocale();
  const t = (s: string) => tr(locale, s);
  const { terms } = getContent("legal", locale);
  return (
    <>
      <PageHero eyebrow={t("Legal")} title={terms.title} text={`${t("Last updated:")} ${terms.updated}`} />
      <section className="bg-white py-16">
        <div className="mx-auto max-w-3xl space-y-10 px-5 lg:px-8">
          {terms.sections.map((s: any) => (
            <Reveal key={s.heading}>
              <h2 className="font-heading text-xl font-bold text-primary">{s.heading}</h2>
              <p className="mt-3 leading-relaxed text-slate-600">{s.text}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
