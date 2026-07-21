import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import GlobalVideoBackground from "@/components/GlobalVideoBackground";
import { getContent } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const settings = getContent("settings", locale);
  const videoUrl = settings.hero?.videoUrl;

  return (
    <>
      {/* Mounted once at layout level: survives client-side navigation, so the
          video keeps playing across pages instead of restarting. */}
      {videoUrl && <GlobalVideoBackground src={videoUrl} poster={settings.hero?.posterUrl} />}
      <div className="relative z-10">
        <Navbar
          logoText={settings.brand.logoText}
          logoUrl={settings.brand.logoUrl}
          logoSize={settings.brand.logoSize}
          items={settings.navbar}
        />
        <main>{children}</main>
        <Footer settings={settings} locale={locale} />
      </div>
    </>
  );
}
