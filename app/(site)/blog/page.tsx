import type { Metadata } from "next";
import Link from "next/link";
import { getContent } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import { tr } from "@/lib/dictionary";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import CTABand from "@/components/CTABand";

export const metadata: Metadata = { title: "Blog & Resources" };

export default async function BlogPage() {
  const locale = await getLocale();
  const t = (s: string) => tr(locale, s);
  const blog = getContent("blog", locale);
  const posts = [...blog.items].sort((a: any, b: any) => b.date.localeCompare(a.date));

  return (
    <>
      <PageHero {...blog.hero} />
      <section className="bg-surface py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post: any, i: number) => (
              <Reveal key={post.slug} delay={(i % 3) * 0.08}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
                >
                  <div
                    className="relative aspect-[16/9] overflow-hidden"
                    style={{ background: `linear-gradient(140deg, hsl(${200 + i * 12} 60% 18%), hsl(${185 + i * 12} 55% 36%))` }}
                  >
                    <div className="grid-texture absolute inset-0 opacity-50" />
                    <span className="absolute left-4 top-4 rounded-full bg-black/30 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                      {post.category}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="font-mono text-xs text-slate-400">
                      {new Date(post.date).toLocaleDateString(locale === "ar" ? "ar-DZ" : locale === "fr" ? "fr-FR" : "en-US", { year: "numeric", month: "long", day: "numeric" })} · {post.readTime}
                    </p>
                    <h2 className="mt-3 font-heading text-lg font-bold leading-snug text-primary transition-colors group-hover:text-accent-deep">
                      {post.title}
                    </h2>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">{post.excerpt}</p>
                    <span className="mt-5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent-deep">
                      {t("Read article")}
                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <CTABand title="Have a Question Our Blog Didn't Answer?" text="Ask our engineers directly — technical consultation is part of what we do." buttonLabel="Ask an Engineer" buttonHref="/contact" />
    </>
  );
}
