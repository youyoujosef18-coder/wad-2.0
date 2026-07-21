import Link from "next/link";
import NewsletterForm from "@/components/NewsletterForm";
import { tr } from "@/lib/dictionary";
import type { Locale } from "@/lib/i18n";

export default function Footer({ settings, locale = "en" }: { settings: any; locale?: Locale }) {
  const { brand, footer, contact, social } = settings;
  const socials: [string, string][] = Object.entries(social || {}) as [string, string][];
  const t = (s: string) => tr(locale, s);

  return (
    <footer className="bg-primary text-white/70">
      <div className="grid-texture mx-auto max-w-7xl px-5 pb-10 pt-16 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5">
              {brand.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={brand.logoUrl}
                  alt={brand.logoText}
                  style={{ height: `${brand.logoSize ?? 36}px` }}
                  className="w-auto max-w-full object-contain"
                />
              ) : (
                <>
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent/15 ring-1 ring-accent/40">
                    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-accent">
                      <path d="M12 2.5c3.5 4.5 6.5 8 6.5 11.5a6.5 6.5 0 1 1-13 0C5.5 10.5 8.5 7 12 2.5Z" />
                    </svg>
                  </span>
                  <span className="font-heading text-lg font-bold tracking-wide text-white">{brand.logoText}</span>
                </>
              )}
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed">{footer.description}</p>
            <div className="mt-6 space-y-1.5 text-sm">
              <p>{contact.address}</p>
              <p>
                <a href={`tel:${contact.phone}`} className="hover:text-accent">{contact.phone}</a>
                {" · "}
                <a href={`mailto:${contact.email}`} className="hover:text-accent">{contact.email}</a>
              </p>
              <p>{contact.hours}</p>
            </div>
            <div className="mt-6 flex gap-3">
              {socials.map(([name, href]) => (
                <a
                  key={name}
                  href={href}
                  aria-label={name}
                  className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-xs font-semibold uppercase transition-colors hover:border-accent hover:text-accent"
                >
                  {name.slice(0, 2)}
                </a>
              ))}
            </div>
          </div>

          {footer.columns.map((col: any) => (
            <div key={col.title}>
              <h3 className="font-heading text-sm font-semibold uppercase tracking-widest text-white">{col.title}</h3>
              <ul className="mt-5 space-y-3 text-sm">
                {col.links.map((link: any) => (
                  <li key={link.href}>
                    <Link href={link.href} className="transition-colors hover:text-accent">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 rounded-2xl border border-white/10 bg-white/5 p-6 lg:flex lg:items-center lg:justify-between">
          <div>
            <h3 className="font-heading font-semibold text-white">{t("Stay informed")}</h3>
            <p className="mt-1 text-sm">{t("Technical guides and industry insight, a few times a year. No noise.")}</p>
          </div>
          <NewsletterForm />
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs sm:flex-row">
          <p>© {new Date().getFullYear()} {brand.companyName}. {footer.bottomNote}</p>
          <div className="flex gap-5">
            <Link href="/privacy" className="hover:text-accent">{t("Privacy Policy")}</Link>
            <Link href="/terms" className="hover:text-accent">{t("Terms & Conditions")}</Link>
            <Link href="/admin" className="hover:text-accent">{t("Admin")}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
