import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { CommissionWall, EmptyBay } from "@/components/art/ArtWall";
import { BranchHero } from "@/components/branch/BranchHero";
import { BranchProductGrid } from "@/components/branch/BranchProductCard";
import { BranchHeading, BranchPillars, CraftSection, OtherAteliers } from "@/components/branch/BranchSections";
import { JsonLd } from "@/components/seo/JsonLd";
import { VolumeCalculator } from "@/components/storefront/VolumeCalculator";
import { CUSTOM_ARTWORK } from "@/lib/artwork-url";
import { ATELIERS, isBranch } from "@/lib/branches";
import { BRAND_NAME } from "@/lib/brand";
import { getProduct, getProductsByBranch } from "@/lib/server/catalog";
import { pageMetadata } from "@/lib/site";
import { breadcrumbLd, collectionLd } from "@/lib/structured-data";

// Rendered per request from the cached catalogue, so admin edits show without a rebuild.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ branch: string }> }): Promise<Metadata> {
  const { branch } = await params;
  if (!isBranch(branch)) return {};
  const atelier = ATELIERS[branch];
  return pageMetadata({
    title: `${atelier.seoTitle} · ${atelier.name}`,
    absoluteTitle: true,
    description: atelier.seoDescription,
    path: atelier.href,
  });
}

export default async function BranchStorefront({ params }: { params: Promise<{ branch: string }> }) {
  const { branch } = await params;
  if (!isBranch(branch)) notFound();
  const atelier = ATELIERS[branch];
  const products = await getProductsByBranch(branch);
  const hero = (await getProduct(branch, atelier.heroProductSlug!)) ?? products[0];
  // Commissions have their own section; the gallery hangs finished works.
  const commissions = products.filter((product) => product.artwork === CUSTOM_ARTWORK);
  const collection = products.filter((product) => product.artwork !== CUSTOM_ARTWORK);
  const tiered = products.filter((product) => product.volumeTiers.length > 0);

  // Series pricing is Bespoke's subject and gets its own section; elsewhere it folds away under the collection.
  const series = tiered.map(({ slug, name, priceBani, volumeTiers }) => ({ slug, name, priceBani, volumeTiers }));
  const seriesSection = branch === "corporate" && series.length > 0;
  // Numbered sections (01 / 04): collection, volume calculator on Bespoke, craft, siblings.
  const total = seriesSection ? 4 : 3;

  return (
    <>
      <JsonLd
        data={[
          collectionLd(branch, products),
          breadcrumbLd([
            [BRAND_NAME, "/"],
            [atelier.name, atelier.href],
          ]),
        ]}
      />
      {hero ? (
        <BranchHero branch={branch} product={hero} products={products} />
      ) : (
        <section className="border-b border-line">
          <div className="mx-auto grid max-w-7xl gap-6 px-4 py-24 sm:px-6">
            <h1 className="display text-hero">{atelier.heroTitle}</h1>
            <p className="max-w-xl text-lg text-muted">Colecția acestui atelier se pregătește. Revino în curând.</p>
          </div>
        </section>
      )}
      <BranchPillars branch={branch} />

      <section id="colectia" className="scroll-mt-16">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <BranchHeading
            branch={branch}
            index={1}
            total={total}
            title={atelier.collectionTitle}
            lead={atelier.collectionLead}
            note={
              branch === "art"
                ? `${collection.length} lucrări, gravate la comandă`
                : `${collection.length} piese, gravate la comandă`
            }
          />
          <BranchProductGrid branch={branch} products={collection} last={commissions.length > 0 && <EmptyBay />} />
          {series.length > 0 && !seriesSection && (
            <details id="volum" className="vol-fold group mt-12 scroll-mt-16 lg:mt-16">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 border-y border-line-strong py-5 [&::-webkit-details-marker]:hidden">
                <span className="grid gap-1">
                  <span className="display text-2xl">Comanzi mai multe bucăți?</span>
                  <span className="text-muted">
                    Unele piese scad cu până la{" "}
                    {Math.max(...series.flatMap(({ volumeTiers }) => volumeTiers.map((t) => t.discountPercent)))}% la serie. Vezi
                    prețul pentru cantitatea ta.
                  </span>
                </span>
                <ChevronDown
                  className="size-6 shrink-0 text-metal-text transition-transform group-open:rotate-180"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </summary>
              <div className="pt-6">
                <VolumeCalculator products={series} />
              </div>
            </details>
          )}
        </div>
      </section>

      {commissions.length > 0 && <CommissionWall sizes={commissions} />}

      {seriesSection && (
        <section id="volum" className="scroll-mt-16">
          <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:pb-24">
            <BranchHeading
              branch={branch}
              index={2}
              total={total}
              title="Cu cât seria e mai mare, cu atât piesa costă mai puțin."
            />
            <VolumeCalculator products={series} />
          </div>
        </section>
      )}

      <CraftSection branch={branch} products={products} index={total - 1} total={total} />
      <OtherAteliers current={branch} index={total} total={total} />
    </>
  );
}
