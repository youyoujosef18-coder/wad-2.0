import Link from "next/link";
import Reveal from "@/components/Reveal";
import { getLocale } from "@/lib/i18n-server";
import { tr } from "@/lib/dictionary";

export default async function CTABand({
  title = "Ready to Solve Your Water Challenge?",
  text = "Tell us about your application and our engineers will respond with a tailored proposal within 48 hours.",
  buttonLabel = "Request a Quote",
  buttonHref = "/quote",
}: {
  title?: string;
  text?: string;
  buttonLabel?: string;
  buttonHref?: string;
}) {
  // Translate via the dictionary; strings without an entry (e.g. values that
  // already come from translated content JSON) pass through unchanged.
  const locale = await getLocale();
  return (
    <section className="relative overflow-hidden bg-primary py-20 lg:py-28">
      <div className="grid-texture absolute inset-0" />
      <div className="absolute left-1/2 top-1/2 h-[500px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/10 blur-3xl" />
      <Reveal className="relative mx-auto max-w-3xl px-5 text-center">
        <h2 className="text-3xl font-bold text-white sm:text-4xl lg:text-5xl">{tr(locale, title)}</h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-white/70">{tr(locale, text)}</p>
        <Link
          href={buttonHref}
          className="btn-liquid mt-9 inline-block rounded-full bg-accent px-10 py-4 font-heading text-sm font-bold uppercase tracking-wider text-primary transition-transform hover:scale-105"
        >
          {tr(locale, buttonLabel)}
        </Link>
      </Reveal>
    </section>
  );
}
