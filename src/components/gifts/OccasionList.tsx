import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductVisual } from "@/components/product/ProductVisual";
import { OCCASIONS, OCCASION_KEYS, occasionHref, type OccasionKey } from "@/lib/occasions";
import type { CatalogProduct } from "@/lib/types";

/** Up to `count` pieces that look different from each other, one per drawing. */
export function pickVaried(products: CatalogProduct[], count: number): CatalogProduct[] {
  const seen = new Set<string>();
  const varied = products.filter(({ visual }) => !seen.has(visual) && seen.add(visual));
  return [...varied, ...products.filter((product) => !varied.includes(product))].slice(0, count);
}

/** The gift occasions as a ruled index: the occasion, then three pieces that suit it, each in its atelier's colours. */
export function OccasionList({
  products,
  exclude,
  heading: Heading = "h2",
}: {
  products: CatalogProduct[];
  exclude?: OccasionKey;
  heading?: "h2" | "h3";
}) {
  const rows = OCCASION_KEYS.filter((key) => key !== exclude)
    .map((key) => ({ occasion: OCCASIONS[key], pieces: products.filter(({ occasions }) => occasions.includes(key)) }))
    .filter(({ pieces }) => pieces.length > 0);
  return (
    <ul className="border-t border-line-strong">
      {rows.map(({ occasion, pieces }) => (
        <li key={occasion.key} className="border-b border-line-strong">
          <Link
            href={occasionHref(occasion.key)}
            className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:gap-x-8 sm:py-5"
          >
            <span className="grid gap-1.5">
              <Heading className="display text-2xl leading-tight transition-colors group-hover:text-accent sm:text-4xl">
                {occasion.label}
              </Heading>
              <span className="text-sm text-muted">
                {pieces.length} {pieces.length === 1 ? "piesă" : pieces.length < 20 ? "piese" : "de piese"}, de la{" "}
                {Math.round(Math.min(...pieces.map(({ priceBani }) => priceBani)) / 100)} RON
              </span>
            </span>
            <span aria-hidden="true" className="flex gap-1.5 sm:gap-2">
              {pickVaried(pieces, 3).map((product) => (
                <span
                  key={product.slug}
                  data-branch={product.branch}
                  className="block size-16 overflow-hidden rounded-branch border border-line bg-surface max-sm:last:hidden sm:size-28"
                >
                  <ProductVisual
                    product={product}
                    className="size-full transition-transform duration-500 group-hover:scale-105"
                  />
                </span>
              ))}
            </span>
            <ArrowRight
              className="hidden size-6 text-metal-text transition-transform duration-300 group-hover:translate-x-1 sm:block"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
