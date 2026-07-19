import Link from "next/link";
import { getLocale } from "@/lib/i18n-server";
import { tr } from "@/lib/dictionary";

export default async function NotFound() {
  const locale = await getLocale();
  const t = (s: string) => tr(locale, s);
  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-primary">
      <div className="grid-texture absolute inset-0" />
      <div className="relative px-5 text-center">
        <p className="font-heading text-8xl font-bold text-accent/30">404</p>
        <h1 className="mt-4 font-heading text-3xl font-bold text-white">{t("This page evaporated.")}</h1>
        <p className="mx-auto mt-4 max-w-md text-white/60">
          {t("The page you're looking for doesn't exist — but plenty of clean water knowledge does.")}
        </p>
        <Link href="/" className="btn-liquid mt-8 inline-block rounded-full bg-accent px-8 py-3.5 font-heading text-sm font-bold uppercase tracking-wider text-primary">
          {t("Back to Home")}
        </Link>
      </div>
    </section>
  );
}
