import type { Metadata } from "next";
import { Inter, Sora, Cairo } from "next/font/google";
import "./globals.css";
import { getContent } from "@/lib/content";
import { ensureFresh } from "@/lib/db";
import { getLocale } from "@/lib/i18n-server";
import { LOCALE_META } from "@/lib/i18n";
import { LocaleProvider } from "@/components/LocaleProvider";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const sora = Sora({ subsets: ["latin"], variable: "--font-sora" });
const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-cairo" });

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const settings = getContent("settings", locale);
  return {
    title: {
      default: settings.seo.defaultTitle,
      template: settings.seo.titleTemplate,
    },
    description: settings.seo.description,
    keywords: settings.seo.keywords,
    openGraph: {
      title: settings.seo.defaultTitle,
      description: settings.seo.description,
      type: "website",
      siteName: settings.brand.companyName,
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // In database mode, make sure this instance has the latest store before
  // rendering (cheap, throttled watermark check; a no-op on file storage).
  await ensureFresh();
  const locale = await getLocale();
  const settings = getContent("settings", locale);
  const c = settings.colors;
  const dir = LOCALE_META[locale].dir;
  return (
    <html
      lang={locale}
      dir={dir}
      data-locale={locale}
      data-video-bg={settings.hero?.videoUrl ? "" : undefined}
      className={`${inter.variable} ${sora.variable} ${cairo.variable}`}
    >
      <body
        style={
          {
            "--brand-primary": c.primary,
            "--brand-primary-light": c.primaryLight,
            "--brand-accent": c.accent,
            "--brand-accent-deep": c.accentDeep,
            "--brand-surface": c.surface,
          } as React.CSSProperties
        }
      >
        <LocaleProvider locale={locale}>{children}</LocaleProvider>
      </body>
    </html>
  );
}
