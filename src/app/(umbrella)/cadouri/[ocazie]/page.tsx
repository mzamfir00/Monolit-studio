import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OccasionList } from "@/components/gifts/OccasionList";
import { ProductCard } from "@/components/product/ProductCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { BRAND_NAME } from "@/lib/brand";
import { OCCASIONS, isOccasion, occasionHref } from "@/lib/occasions";
import { getActiveProducts, getProductsForOccasion } from "@/lib/server/catalog";
import { pageMetadata } from "@/lib/site";
import { breadcrumbLd, occasionLd } from "@/lib/structured-data";

type Params = Promise<{ ocazie: string }>;

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { ocazie } = await params;
  if (!isOccasion(ocazie)) return {};
  const occasion = OCCASIONS[ocazie];
  return pageMetadata({
    title: occasion.seoTitle,
    description: occasion.seoDescription,
    path: occasionHref(ocazie),
    hubImage: true,
  });
}

export default async function OccasionPage({ params }: { params: Params }) {
  const { ocazie } = await params;
  if (!isOccasion(ocazie)) notFound();
  const occasion = OCCASIONS[ocazie];
  const [products, all] = await Promise.all([getProductsForOccasion(ocazie), getActiveProducts()]);
  return (
    <>
      <JsonLd
        data={[
          occasionLd(occasion, products),
          breadcrumbLd([
            [BRAND_NAME, "/"],
            ["Cadouri", "/cadouri"],
            [occasion.label, occasionHref(ocazie)],
          ]),
        ]}
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <nav aria-label="Fir de navigare" className="pt-8 text-sm text-muted">
          <ol className="flex flex-wrap gap-2">
            <li>
              <Link href="/cadouri" className="underline-offset-4 hover:text-ink hover:underline">
                Cadouri
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">{occasion.label}</li>
          </ol>
        </nav>
        <section className="pb-20 pt-8 lg:pb-28">
          <div className="mb-12 grid gap-6 lg:grid-cols-12 lg:items-end">
            <h1 className="display text-hero lg:col-span-7">{occasion.title}</h1>
            <p className="text-lg leading-relaxed text-muted lg:col-span-5">{occasion.lead}</p>
          </div>
          <h2 className="sr-only">Piesele pentru această ocazie</h2>
          {products.length > 0 ? (
            <ul className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <li key={product.slug} className="min-w-0">
                  <ProductCard product={product} showBranch />
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-branch-lg border border-line bg-surface p-8">
              Pregătim piese pentru această ocazie. Între timp, vezi{" "}
              <Link href="/cadouri" className="underline underline-offset-4">
                celelalte cadouri
              </Link>
              .
            </p>
          )}
        </section>
        <section aria-labelledby="alte-ocazii" className="pb-20 lg:pb-28">
          <h2 id="alte-ocazii" className="display mb-8 text-h2">
            Alte ocazii
          </h2>
          <OccasionList products={all} exclude={ocazie} heading="h3" />
        </section>
      </div>
    </>
  );
}
