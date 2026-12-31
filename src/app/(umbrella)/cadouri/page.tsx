import type { Metadata } from "next";
import { OccasionList } from "@/components/gifts/OccasionList";
import { JsonLd } from "@/components/seo/JsonLd";
import { BRAND_NAME } from "@/lib/brand";
import { getActiveProducts } from "@/lib/server/catalog";
import { pageMetadata } from "@/lib/site";
import { breadcrumbLd } from "@/lib/structured-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Cadouri gravate, pe ocazii",
  description:
    "Cadouri personalizate gravate mecanic: mărțișoare, nuntă și botez, cadouri pentru el, plăcuțe pentru casă, brățări medicale și plăci comemorative.",
  path: "/cadouri",
  hubImage: true,
});

export default async function GiftsPage() {
  const products = await getActiveProducts();
  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          [BRAND_NAME, "/"],
          ["Cadouri", "/cadouri"],
        ])}
      />
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-14 sm:px-6 lg:pb-28 lg:pt-20">
        <div className="mb-12 grid gap-6 lg:grid-cols-12 lg:items-end">
          <h1 className="display text-hero lg:col-span-8">
            Cadouri cu <em className="block text-accent">un nume pe ele.</em>
          </h1>
          <p className="text-lg text-muted lg:col-span-4">
            Alege ocazia. Găsești piese din toate atelierele, pe care le poți pune în același coș.
          </p>
        </div>
        <OccasionList products={products} />
      </section>
    </>
  );
}
