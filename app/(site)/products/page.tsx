import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import PageHero from "@/components/PageHero";
import ProductsCatalog from "@/components/ProductsCatalog";
import CTABand from "@/components/CTABand";

export const metadata: Metadata = { title: "Products" };

export default async function ProductsPage() {
  const locale = await getLocale();
  const products = getContent("products", locale);
  return (
    <>
      <PageHero {...products.hero} />
      <section className="bg-surface py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <ProductsCatalog products={products.items} categories={products.categories} />
        </div>
      </section>
      <CTABand title="Need a Custom Configuration?" text="Every product line is configurable — capacity, materials, automation level. Tell us your specification." />
    </>
  );
}
