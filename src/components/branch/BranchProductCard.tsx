import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, PawPrint } from "lucide-react";
import { ArtProductCard } from "@/components/art/ArtWall";
import { lowestUnitPrice } from "@/components/product/ProductCard";
import { ProductVisual } from "@/components/product/ProductVisual";
import { cn, formatNumber, formatRon } from "@/lib/format";
import { volumeDiscount } from "@/lib/pricing";
import type { Branch, CatalogProduct } from "@/lib/types";
import { ENGRAVING_METHODS, MATERIAL_LABELS } from "@/lib/workshop";
import { Crosshairs, JEWELRY_CUT, PET_MATERIAL_TAG, VAULT_MACHINE_TAG, corporateCategory, pad2, productHref } from "./primitives";

interface CardProps {
  product: CatalogProduct;
  /** Position in the collection, for indexed systems (Business's N° 01). */
  index: number;
}

const isLowStock = (product: CatalogProduct) => product.stockQuantity <= product.lowStockThreshold;
const hasTiers = (product: CatalogProduct) => product.volumeTiers.length > 0;
const displayPrice = (product: CatalogProduct) => formatRon(hasTiers(product) ? lowestUnitPrice(product) : product.priceBani);

/** Polaroid in cream with a stitched seam, durability tag and a friendly pill CTA. */
function PetProductCard({ product }: CardProps) {
  return (
    <Link href={productHref(product)} className="group block h-full">
      <article className="flex h-full flex-col rounded-3xl border border-accent/15 bg-panel p-3 shadow-sm transition-[translate,box-shadow] duration-300 group-hover:-translate-y-1.5 group-hover:shadow-xl max-sm:rounded-2xl max-sm:p-2">
        <div className="relative overflow-hidden rounded-2xl bg-surface max-sm:rounded-xl">
          <ProductVisual
            product={product}
            className="aspect-square w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-panel/95 px-3 py-1 text-xs font-semibold text-accent shadow-sm max-sm:hidden">
            <PawPrint className="size-3.5 text-metal" aria-hidden="true" />
            {PET_MATERIAL_TAG[product.material]}
          </span>
          {isLowStock(product) && (
            <span className="absolute right-2 top-2 rounded-full bg-metal-text px-3 py-1 text-xs font-semibold text-panel sm:right-3 sm:top-3">
              Ultimele bucăți
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2 px-2 pb-1.5 pt-3 sm:px-3 sm:pb-2 sm:pt-5">
          <h3 className="display text-lg leading-tight sm:text-card">{product.name}</h3>
          <p className="text-sm text-muted max-sm:hidden">{product.subtitle}</p>
          <div className="mt-auto pt-2 sm:pt-5">
            <div aria-hidden="true" className="border-t-2 border-dashed border-accent/20" />
            <div className="flex items-center justify-between gap-2 pt-2.5 sm:gap-3 sm:pt-4">
              <p>
                {hasTiers(product) && <span className="block text-xs text-muted">De la</span>}
                <span className="text-base font-semibold text-accent sm:text-xl">{displayPrice(product)}</span>
              </p>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent p-2 text-sm font-semibold text-panel transition-colors group-hover:bg-metal-text sm:px-4 sm:py-2.5">
                <span className="max-sm:hidden">Personalizează</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </span>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}

/** Lookbook frame: no box, no shadow, a hairline that warms to gold; centred caption. */
function JewelryProductCard({ product }: CardProps) {
  return (
    <Link href={productHref(product)} className="group block text-center">
      <div className="relative flex aspect-[3/4] items-center justify-center border border-line bg-panel transition-colors duration-500 group-hover:border-accent">
        <ProductVisual product={product} className="w-[86%] transition-transform duration-700 group-hover:scale-[1.03]" />
        {isLowStock(product) && <span className="absolute inset-x-0 bottom-3 text-xs text-metal-text">Ultimele piese</span>}
      </div>
      <h3 className="display mt-4 text-lg leading-snug sm:mt-6 sm:text-2xl">{product.name}</h3>
      <p className="mt-1.5 text-sm text-muted max-sm:hidden">
        {MATERIAL_LABELS[product.material]}, {JEWELRY_CUT[product.engravingMethod].toLowerCase()}
      </p>
      <p className="mt-1.5 sm:text-lg">
        {hasTiers(product) && "De la "}
        {displayPrice(product)}
      </p>
      <span className="mt-3 inline-block border-b-[0.5px] border-ink pb-1 text-sm opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 max-sm:hidden [@media(hover:none)]:opacity-100">
        Configurează piesa
      </span>
    </Link>
  );
}

/** Machined chassis: crosshair corners, SKU / machine header bar and a two-cell spec footer. */
function VaultProductCard({ product }: CardProps) {
  return (
    <Link href={productHref(product)} className="group block h-full">
      <article className="relative flex h-full flex-col border border-line bg-surface transition-colors duration-300 group-hover:border-accent">
        <Crosshairs className="text-line-strong group-hover:text-accent" />
        <header className="flex items-center justify-between gap-3 border-b border-line px-3 py-2 font-mono text-xs uppercase text-accent sm:px-4 sm:py-2.5">
          <span className="truncate">{product.blankSku}</span>
          <span className="shrink-0 text-muted max-xl:hidden">{VAULT_MACHINE_TAG[product.engravingMethod]}</span>
        </header>
        <div className="texture relative bg-bg">
          <ProductVisual
            product={product}
            className="aspect-square w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          {isLowStock(product) && (
            <span className="absolute bottom-3 left-3 border border-accent/60 bg-bg px-2 py-1 font-mono text-xs uppercase text-accent">
              Stoc: {product.stockQuantity} buc
            </span>
          )}
        </div>
        <div className="grid gap-1.5 border-t border-line px-3 py-3 sm:px-4 sm:py-4">
          <h3 className="display text-base leading-tight sm:text-card">{product.name}</h3>
          <p className="text-sm text-muted max-sm:hidden">
            {MATERIAL_LABELS[product.material]}, {ENGRAVING_METHODS[product.engravingMethod].shortLabel.toLowerCase()}
          </p>
        </div>
        <dl className="mt-auto grid divide-line border-t border-line font-mono text-sm sm:grid-cols-2 sm:divide-x">
          <div className="px-4 py-3 max-sm:hidden">
            <dt className="text-xs text-muted">Cote</dt>
            <dd>
              {formatNumber(product.widthMm)}×{formatNumber(product.heightMm)} mm
            </dd>
          </div>
          <div className="px-3 py-2.5 sm:px-4 sm:py-3 sm:text-right">
            <dt className="text-xs text-muted">{hasTiers(product) ? "De la" : "Preț"}</dt>
            <dd className="text-base font-bold text-accent">{displayPrice(product)}</dd>
          </div>
        </dl>
      </article>
    </Link>
  );
}

/** Unit price against the 25-piece batch price, plus the full tier ladder. */
function TierBar({ product }: { product: CatalogProduct }) {
  if (!hasTiers(product)) {
    return (
      <p className="border border-grid px-3 py-2.5">
        <span className="block font-mono text-xs text-muted">Preț fix</span>
        <span className="font-semibold">{formatRon(product.priceBani)}</span>
      </p>
    );
  }
  const batchDiscount = volumeDiscount(product.volumeTiers, 25);
  const batch = Math.round((product.priceBani * (100 - batchDiscount)) / 100);
  return (
    <div className="grid gap-2">
      <dl className="grid border border-grid sm:grid-cols-2">
        <div className="border-grid px-3 py-2 max-sm:border-b sm:border-r sm:py-2.5">
          <dt className="font-mono text-xs text-muted">1 buc.</dt>
          <dd className="font-semibold">{formatRon(product.priceBani)}</dd>
        </div>
        <div className="bg-ink px-3 py-2 text-panel sm:py-2.5">
          <dt className="font-mono text-xs opacity-80">de la 25 buc.</dt>
          <dd className="font-semibold">{formatRon(batch)}</dd>
        </div>
      </dl>
      <ol className="flex gap-px max-sm:hidden" aria-label="Tranșe de volum">
        {product.volumeTiers.map((tier) => (
          <li key={tier.minQuantity} className="grid flex-1 gap-1">
            <span
              aria-hidden="true"
              className="h-1.5 bg-accent"
              style={{
                opacity: 0.25 + (0.75 * tier.discountPercent) / Math.max(...product.volumeTiers.map((t) => t.discountPercent)),
              }}
            />
            <span className="font-mono text-xs leading-tight">
              {tier.minQuantity}+<span className="block text-accent">−{tier.discountPercent}%</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Seamless grid cell of the Swiss specification sheet; borders are shared with its neighbours. */
function CorporateProductCard({ product, index }: CardProps) {
  return (
    <Link
      href={productHref(product)}
      className="group flex h-full flex-col gap-4 border-b border-r border-grid bg-bg p-3 transition-colors sm:gap-6 sm:p-6 hover:bg-panel"
    >
      <div className="flex items-center justify-between gap-3 font-mono text-sm">
        <span>N° {pad2(index + 1)}</span>
        <span className="font-sans text-muted max-sm:hidden">{corporateCategory(product.visual)}</span>
      </div>
      <div className="texture flex aspect-[4/3] items-center justify-center border border-grid bg-panel">
        <ProductVisual product={product} className="h-full transition-transform duration-700 group-hover:scale-[1.03]" />
      </div>
      <div className="grid gap-2">
        <h3 className="display text-[13px] leading-snug min-[360px]:text-sm sm:text-card">{product.name}</h3>
        <p className="text-sm text-muted max-sm:hidden">{product.subtitle}</p>
      </div>
      <div className="mt-auto">
        <TierBar product={product} />
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-grid pt-3 text-sm sm:pt-4">
        <span className="truncate font-mono text-xs text-muted max-sm:hidden">{product.blankSku}</span>
        <span className="flex shrink-0 items-center gap-1 font-semibold">
          Specificație
          <ArrowUpRight
            className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  );
}

export function BranchProductCard({ branch, ...props }: CardProps & { branch: Branch }) {
  switch (branch) {
    case "pet":
      return <PetProductCard {...props} />;
    case "jewelry":
      return <JewelryProductCard {...props} />;
    case "vault":
      return <VaultProductCard {...props} />;
    case "corporate":
      return <CorporateProductCard {...props} />;
    case "art":
      return <ArtProductCard product={props.product} />;
  }
}

const GRID: Record<Branch, string> = {
  pet: "grid grid-cols-2 gap-3 sm:gap-7 lg:grid-cols-3",
  // Editorial stagger: the middle column of each row drops, like a magazine spread.
  jewelry: "grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-10 sm:gap-y-16 lg:grid-cols-3 lg:[&>*:nth-child(3n+2)]:mt-20",
  vault: "grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3",
  // Parent draws the top/left rules, each cell its right/bottom ones: one continuous 1px grid.
  corporate: "grid grid-cols-2 border-l border-t border-grid lg:grid-cols-3",
  // No gap between bays: the brass rail runs along the whole row.
  art: "grid grid-cols-2 gap-y-10 sm:gap-y-16 lg:grid-cols-3",
};

export function BranchProductGrid({
  branch,
  products,
  last,
  className,
}: {
  branch: Branch;
  products: CatalogProduct[];
  /** Closing cell after the products. */
  last?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn(GRID[branch], "[&>*]:min-w-0", className)}>
      {products.map((product, index) => (
        <BranchProductCard key={product.slug} branch={branch} product={product} index={index} />
      ))}
      {last}
    </div>
  );
}
