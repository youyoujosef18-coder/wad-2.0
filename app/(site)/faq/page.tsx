import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import FAQAccordion from "@/components/FAQAccordion";
import CTABand from "@/components/CTABand";

export const metadata: Metadata = { title: "FAQ" };

export default async function FAQPage() {
  const locale = await getLocale();
  const faq = getContent("faq", locale);
  return (
    <>
      <PageHero {...faq.hero} />
      <section className="bg-surface py-20 lg:py-24">
        <div className="mx-auto max-w-3xl space-y-14 px-5 lg:px-8">
          {faq.categories.map((cat: any) => (
            <Reveal key={cat.name}>
              <h2 className="font-heading text-xl font-bold text-primary">{cat.name}</h2>
              <div className="mt-3 h-1 w-12 rounded-full bg-accent" />
              <div className="mt-6">
                <FAQAccordion items={cat.items} />
              </div>
            </Reveal>
          ))}
        </div>
      </section>
      <CTABand title="Still Have Questions?" text="Our engineers answer every enquiry personally — usually within one business day." buttonLabel="Contact Us" buttonHref="/contact" />
    </>
  );
}
