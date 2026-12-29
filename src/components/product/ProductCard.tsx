import Link from "next/link";
import { ATELIERS } from "@/lib/branches";
import { formatRon } from "@/lib/format";
import type { CatalogProduct } from "@/lib/types";
import { MATERIAL_LABELS } from "@/lib/workshop";
import { ProductVisual } from "./ProductVisual";

export function lowestUnitPrice(product: CatalogProduct) {
  const best = Math.max(0, ...product.volumeTiers.map((tier) => tier.discountPercent));
  return Math.round((product.priceBani * (100 - best)) / 100);
}

/** Self-themed card: it carries its own data-branch, so it keeps its identity inside a mixed grid. */
export function ProductCard({ product, showBranch = false }: { product: CatalogProduct; showBranch?: boolean }) {
  const hasTiers = product.volumeTiers.length > 0;
  const lowStock = product.stockQuantity <= product.lowStockThreshold;
  return (
    <Link href={`${ATELIERS[product.branch].href}/produs/${product.slug}`} className="group block h-full">
      <article
        data-branch={product.branch}
        className="flex h-full flex-col overflow-hidden rounded-branch-lg border border-line bg-bg text-ink transition-shadow duration-300 group-hover:shadow-xl"
      >
        <div className="texture relative aspect-square overflow-hidden bg-surface">
          <ProductVisual
            product={product}
            className="size-full transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          {lowStock && (
            <span className="absolute left-3 top-3 rounded-full bg-bg/90 px-2.5 py-1 text-xs font-medium text-metal-text">
              Ultimele bucăți
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-1.5 p-4 sm:gap-2 sm:p-5">
          <p className="text-[13px] leading-snug text-metal-text">
            {showBranch ? ATELIERS[product.branch].name : MATERIAL_LABELS[product.material]}
          </p>
          <h3 className="display text-[1.05rem] leading-tight sm:text-[1.35rem]">{product.name}</h3>
          <p className="text-sm text-muted max-sm:hidden">{product.subtitle}</p>
          <p className="mt-auto pt-2 font-semibold sm:pt-3 sm:text-lg">
            {hasTiers && <span className="text-sm font-normal text-muted">de la </span>}
            {formatRon(hasTiers ? lowestUnitPrice(product) : product.priceBani)}
          </p>
        </div>
      </article>
    </Link>
  );
}
