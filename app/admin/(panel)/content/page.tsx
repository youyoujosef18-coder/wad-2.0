import Link from "next/link";
import { CONTENT_SECTIONS } from "@/lib/content";

const DESCRIPTIONS: Record<string, string> = {
  settings: "Global settings — branding, navigation, footer, SEO (use the Branding page for a friendlier editor).",
  home: "Homepage — hero headline, buttons, statistics, featured sections, CTA.",
  about: "About page — mission, vision, values, timeline, capabilities.",
  services: "All 24 services — overviews, applications, advantages, FAQs.",
  projects: "Project portfolio — details, capacities, equipment, categories.",
  references: "Client references, certificates, industries and countries.",
  products: "Product catalog — specifications, applications, categories.",
  technologies: "Educational content — RO demo stages and technology pages.",
  blog: "Blog articles and resources.",
  faq: "FAQ categories and questions.",
  legal: "Privacy policy and terms & conditions.",
};

export default function ContentPage() {
  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-slate-900">Content Manager</h1>
      <p className="mt-1 text-sm text-slate-500">
        Every word on the website lives in these sections. Edit and save — changes go live immediately.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CONTENT_SECTIONS.map((section) => (
          <Link
            key={section}
            href={`/admin/content/${section}`}
            className="group rounded-2xl bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-bold capitalize text-slate-900 group-hover:text-accent-deep">{section}</h2>
              <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-slate-300 transition-all group-hover:translate-x-1 group-hover:stroke-accent-deep" fill="none" strokeWidth="2.5">
                <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <p className="mt-2 text-sm text-slate-500">{DESCRIPTIONS[section]}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
