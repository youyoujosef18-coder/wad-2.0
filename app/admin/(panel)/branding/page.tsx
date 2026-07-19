import BrandingForm from "@/components/admin/BrandingForm";
import { getContent } from "@/lib/content";

export default function BrandingPage() {
  const settings = getContent("settings");
  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-slate-900">Branding & Identity</h1>
      <p className="mt-1 text-sm text-slate-500">
        White-label controls — change these and the entire website rebrands instantly. No code required.
      </p>
      <div className="mt-8">
        <BrandingForm initialSettings={settings} />
      </div>
    </div>
  );
}
