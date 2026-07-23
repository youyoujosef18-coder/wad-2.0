import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import { tr } from "@/lib/dictionary";
import Reveal from "@/components/Reveal";
import LeadForm from "@/components/LeadForm";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const product = getContent("products", locale).items.find((p: any) => p.slug === slug);
  return { title: product?.name ?? "Product", description: product?.short };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = await getLocale();
  const t = (s: string) => tr(locale, s);
  const products = getContent("products", locale);
  const product = products.items.find((p: any) => p.slug === slug);
  if (!product) notFound();

  // A product edited through the admin may be missing optional arrays/fields.
  // Treat them as empty rather than letting `.map` throw a 500.
  const specs: any[] = Array.isArray(product.specs) ? product.specs : [];
  const applications: string[] = Array.isArray(product.applications) ? product.applications : [];
  const related = (Array.isArray(product.related) ? product.related : [])
    .map((r: string) => products.items.find((p: any) => p.slug === r))
    .filter(Boolean);
  const quoteLabel = String(product.name ?? "").split("—")[0].trim();

  return (
    <>
      <section className="relative overflow-hidden bg-primary pb-20 pt-36 lg:pt-44">
        <div className="grid-texture absolute inset-0" />
        <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
          <Reveal>
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-white/50">
              <Link href="/products" className="hover:text-accent">{t("Products")}</Link>
              <span>/</span>
              <span className="text-accent">{product.category}</span>
            </div>
            <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-tight text-white sm:text-5xl">{product.name}</h1>
            <p className="mt-4 max-w-2xl text-lg text-white/70">{product.short}</p>
          </Reveal>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 lg:grid-cols-3 lg:px-8">
          <div className="space-y-12 lg:col-span-2">
            {/* product image */}
            <Reveal>
              {product.image ? (
                <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-slate-200 bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={product.image} alt={product.name} className="h-full w-full object-contain p-6" />
                  <span className="absolute left-4 top-4 rounded-full bg-primary/85 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                    {product.category}
                  </span>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-3">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className={`relative overflow-hidden rounded-3xl ${i === 0 ? "sm:col-span-2 sm:row-span-2 aspect-[4/3]" : "aspect-[4/3]"}`}
                      style={{ background: `linear-gradient(150deg, hsl(${208 - i * 8} 60% ${16 + i * 6}%), hsl(${195 - i * 8} 55% ${30 + i * 6}%))` }}
                    >
                      <div className="grid-texture absolute inset-0 opacity-50" />
                      <svg viewBox="0 0 24 24" className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 fill-white/20">
                        <path d="M12 2.5c3.5 4.5 6.5 8 6.5 11.5a6.5 6.5 0 1 1-13 0C5.5 10.5 8.5 7 12 2.5Z" />
                      </svg>
                    </div>
                  ))}
                </div>
              )}
            </Reveal>

            <Reveal>
              <h2 className="font-heading text-2xl font-bold text-primary">{t("Description")}</h2>
              <p className="mt-4 text-lg leading-relaxed text-slate-600">{product.description}</p>
            </Reveal>

            {/* specs table */}
            {specs.length > 0 && (
              <Reveal>
                <h2 className="font-heading text-2xl font-bold text-primary">{t("Technical Specifications")}</h2>
                <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
                  {specs.map((s: any, i: number) => (
                    <div key={s.label ?? i} className={`flex justify-between gap-6 px-6 py-4 text-sm ${i % 2 ? "bg-white" : "bg-surface"}`}>
                      <span className="font-medium text-slate-500">{s.label}</span>
                      <span className="text-right font-semibold text-primary">{s.value}</span>
                    </div>
                  ))}
                </div>
              </Reveal>
            )}

            {applications.length > 0 && (
              <Reveal>
                <h2 className="font-heading text-2xl font-bold text-primary">{t("Applications")}</h2>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  {applications.map((a: string) => (
                    <span key={a} className="rounded-full border border-slate-200 bg-surface px-4 py-2 text-sm font-medium text-slate-700">
                      {a}
                    </span>
                  ))}
                </div>
              </Reveal>
            )}

            {related.length > 0 && (
              <Reveal>
                <h2 className="font-heading text-2xl font-bold text-primary">{t("Related Products")}</h2>
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  {related.map((r: any) => (
                    <Link key={r.slug} href={`/products/${r.slug}`} className="group rounded-2xl border border-slate-200 p-5 transition-all hover:border-accent/50 hover:shadow-lg">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{r.category}</p>
                      <p className="mt-2 font-heading text-sm font-bold text-primary group-hover:text-accent-deep">{r.name}</p>
                    </Link>
                  ))}
                </div>
              </Reveal>
            )}
          </div>

          <div className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <Reveal variant="right">
              <div className="rounded-3xl border border-slate-200 bg-surface p-7 shadow-sm">
                <LeadForm type="quote" service={product.name} compact title={`${t("Request a quote —")} ${quoteLabel}`} />
              </div>
            </Reveal>
            <Reveal variant="right" delay={0.1}>
              <div className="rounded-3xl border border-slate-200 p-7">
                <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-primary">{t("Datasheet")}</h3>
                <Link
                  href="/quote"
                  className="mt-4 flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:border-accent-deep hover:text-accent-deep"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {t("Download PDF Datasheet")}
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
