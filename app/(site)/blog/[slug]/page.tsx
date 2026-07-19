import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import { tr } from "@/lib/dictionary";
import Reveal from "@/components/Reveal";
import CTABand from "@/components/CTABand";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const post = getContent("blog", locale).items.find((p: any) => p.slug === slug);
  return { title: post?.title ?? "Article", description: post?.excerpt };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = await getLocale();
  const t = (s: string) => tr(locale, s);
  const blog = getContent("blog", locale);
  const post = blog.items.find((p: any) => p.slug === slug);
  if (!post) notFound();

  const others = blog.items.filter((p: any) => p.slug !== slug).slice(0, 3);

  return (
    <>
      <section className="relative overflow-hidden bg-primary pb-16 pt-36 lg:pt-44">
        <div className="grid-texture absolute inset-0" />
        <div className="relative mx-auto max-w-3xl px-5 lg:px-8">
          <Reveal>
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-white/50">
              <Link href="/blog" className="hover:text-accent">{t("Resources")}</Link>
              <span>/</span>
              <span className="text-accent">{post.category}</span>
            </div>
            <h1 className="mt-6 text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">{post.title}</h1>
            <p className="mt-5 font-mono text-sm text-white/50">
              {new Date(post.date).toLocaleDateString(locale === "ar" ? "ar-DZ" : locale === "fr" ? "fr-FR" : "en-US", { year: "numeric", month: "long", day: "numeric" })} · {post.readTime} {t("read")}
            </p>
          </Reveal>
        </div>
      </section>

      <article className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <Reveal>
            <p className="text-xl font-medium leading-relaxed text-slate-700">{post.excerpt}</p>
            <div className="my-8 h-px bg-slate-200" />
            {post.body.split("\n\n").map((para: string, i: number) => (
              <p key={i} className="mb-6 whitespace-pre-line text-lg leading-relaxed text-slate-600">
                {para}
              </p>
            ))}
          </Reveal>

          <Reveal>
            <h2 className="mt-16 font-heading text-2xl font-bold text-primary">{t("More Articles")}</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {others.map((o: any) => (
                <Link key={o.slug} href={`/blog/${o.slug}`} className="group rounded-2xl border border-slate-200 p-5 transition-all hover:border-accent/50 hover:shadow-lg">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{o.category}</p>
                  <p className="mt-2 font-heading text-sm font-bold leading-snug text-primary group-hover:text-accent-deep">{o.title}</p>
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </article>

      <CTABand title="Put This Knowledge to Work" text="Talk to our engineers about your water treatment challenge." />
    </>
  );
}
