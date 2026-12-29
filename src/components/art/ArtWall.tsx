import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { ARTWORK_LABELS, CUSTOM_ARTWORK, isArtworkKey } from "@/lib/artwork-url";
import { artOuterMm } from "@/lib/blank-geometry";
import { cn, formatMm, formatRon } from "@/lib/format";
import type { CatalogProduct } from "@/lib/types";
import { MATERIAL_LABELS } from "@/lib/workshop";
import { ArtPiece } from "./ArtPiece";

// Maison Burin's wall: works hung on wires from the brass rail, with cream museum labels beside them.

const hrefOf = (product: CatalogProduct) => `/art/produs/${product.slug}`;

/** Title of the work, or the product's name when it is not one of the gallery's drawings. */
export const workTitle = (product: CatalogProduct) =>
  isArtworkKey(product.artwork) ? ARTWORK_LABELS[product.artwork] : product.name;

export const platesLabel = ({ panelColumns, panelRows }: Pick<CatalogProduct, "panelColumns" | "panelRows">) => {
  const count = panelColumns * panelRows;
  return count === 1 ? "o placă" : `${count} plăci`;
};

/** "43,2 × 23,2 cm" */
export const sizeCm = ({ widthMm, heightMm }: Pick<CatalogProduct, "widthMm" | "heightMm">) =>
  formatMm(widthMm / 10, heightMm / 10).replace(/mm$/, "cm");

export function WallLabel({
  product,
  catalogueNumber,
  heading: Heading = "p",
  className,
  children,
}: {
  product: CatalogProduct;
  catalogueNumber?: string;
  heading?: "p" | "h3";
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div data-branch="art" className={cn("wall-label grid content-start gap-2 p-4 text-left", className)}>
      {catalogueNumber && <p className="text-xs text-muted">{catalogueNumber}</p>}
      <Heading className="display text-xl leading-none sm:text-[1.7rem]">{workTitle(product)}</Heading>
      <p className="text-[13px] leading-snug text-muted">
        {MATERIAL_LABELS[product.material]}, {platesLabel(product)} pe stejar
        <br />
        {sizeCm(product)}
      </p>
      {children}
    </div>
  );
}

/** A work at the wall's shared scale: --mm is the size of one millimetre, set by the wall. */
function HungWork({ product, low = false }: { product: CatalogProduct; low?: boolean }) {
  const { w } = artOuterMm(product.panelColumns, product.panelRows);
  return (
    <Link
      href={hrefOf(product)}
      style={{ width: `calc(${w} * var(--mm))` } as CSSProperties}
      className={cn("hung block shrink-0 transition-transform duration-700 ease-out hover:translate-y-1", low && "hung-low")}
      aria-label={`${product.name}, ${sizeCm(product)}, ${formatRon(product.priceBani)}`}
    >
      <ArtPiece product={product} className="block h-auto w-full" />
    </Link>
  );
}

/** Opening wall: the signature work, four smaller ones around it, all at one scale, and the signature's label. */
export function SalonWall({ product, products }: { product: CatalogProduct; products: CatalogProduct[] }) {
  const rest = products.filter((other) => other.slug !== product.slug && other.artwork && other.artwork !== CUSTOM_ARTWORK);
  const take = (fits: (candidate: CatalogProduct) => boolean) => {
    const index = rest.findIndex(fits);
    return index < 0 ? null : rest.splice(index, 1)[0];
  };
  const tall = take((work) => work.panelRows > work.panelColumns);
  const square = take((work) => work.panelColumns === 2 && work.panelRows === 2);
  const small = take((work) => work.panelColumns === 1 && work.panelRows === 1);
  return (
    <div className="relative grid justify-items-center gap-[calc(46*var(--mm))] overflow-clip pb-10 pt-[calc(90*var(--mm))] [--mm:clamp(0.4px,0.132vw,0.92px)] lg:overflow-visible lg:pt-[calc(64*var(--mm))] lg:[--mm:clamp(0.62px,0.068vw,1.05px)]">
      {/* On wide screens the works hang from the masthead's rail; stacked under the text, the wall brings its own. */}
      <div aria-hidden="true" className="picture-rail absolute inset-x-0 top-0 lg:hidden" />
      <div className="flex items-center justify-center gap-[calc(46*var(--mm))]">
        <HungWork product={product} />
        {tall && <HungWork product={tall} />}
      </div>
      <div className="flex items-center justify-center gap-[calc(46*var(--mm))]">
        {square && <HungWork product={square} low />}
        <Link href={hrefOf(product)} className="block w-40 sm:w-52">
          <WallLabel product={product} catalogueNumber="Lucrarea de sus">
            <p className="flex items-center justify-between gap-2 border-t border-line pt-2 text-sm font-semibold">
              {formatRon(product.priceBani)}
              <ArrowRight className="size-4" aria-hidden="true" />
            </p>
          </WallLabel>
        </Link>
        {small && (
          <div className="hidden sm:block">
            <HungWork product={small} low />
          </div>
        )}
      </div>
    </div>
  );
}

/** One bay of the collection wall; bays touch, so the brass rail runs unbroken along the row. */
export function ArtProductCard({ product }: { product: CatalogProduct }) {
  const { w, h } = artOuterMm(product.panelColumns, product.panelRows);
  // Larger works look larger, without shrinking a single plate to a stamp.
  const presence = 0.66 + 0.34 * Math.min(1, Math.max(w, h) / 520);
  const width = Math.min(78, (66 * w) / h) * presence;
  const lowStock = product.stockQuantity <= product.lowStockThreshold;
  return (
    <Link href={hrefOf(product)} className="group flex h-full flex-col">
      <div className="lamplit relative overflow-clip">
        <div aria-hidden="true" className="picture-rail" />
        <div className="flex aspect-[1/0.94] items-center justify-center pt-4">
          <div
            className="hung transition-transform duration-700 ease-out group-hover:translate-y-1"
            style={{ width: `${width}%` }}
          >
            <ArtPiece product={product} className="block h-auto w-full" />
          </div>
        </div>
      </div>
      <div className="flex flex-1 px-1.5 sm:px-8">
        <WallLabel product={product} heading="h3" className="w-full grid-rows-[auto_auto_1fr_auto] max-sm:p-3">
          <p className="flex items-end justify-between gap-3 border-t border-line pt-2.5 text-sm">
            <span className="text-base font-semibold">{formatRon(product.priceBani)}</span>
            <span className="inline-flex items-center gap-1 text-metal-text underline-offset-4 group-hover:underline">
              <span className="max-sm:hidden">
                {lowStock ? "Ultimele piese" : product.artwork === CUSTOM_ARTWORK ? "Încarcă imaginea" : "Alege metalul"}
              </span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </span>
          </p>
        </WallLabel>
      </div>
    </Link>
  );
}

/** The free place at the end of the collection: a lit, empty bay that leads to the commission. */
export function EmptyBay() {
  return (
    <Link href="#comanda" className="group flex h-full flex-col">
      <div className="lamplit relative overflow-clip">
        <div aria-hidden="true" className="picture-rail" />
        <div className="flex aspect-[1/0.94] items-center justify-center pt-4">
          <div className="hung flex aspect-square w-1/2 items-center justify-center border border-dashed border-metal text-center transition-transform duration-700 ease-out group-hover:translate-y-1">
            <span className="display text-xl text-metal-text sm:text-3xl">Loc liber</span>
          </div>
        </div>
      </div>
      <div className="flex flex-1 px-1.5 sm:px-8">
        <div data-branch="art" className="wall-label grid w-full content-between gap-2 p-3 sm:p-4">
          <div className="grid gap-2">
            <h3 className="display text-xl leading-none sm:text-[1.7rem]">Fotografia ta</h3>
            <p className="text-[13px] leading-snug text-muted">
              Aici poate sta un chip, o casă sau un desen de copil. Îl redesenăm noi din linii.
            </p>
          </div>
          <p className="flex items-center justify-end gap-1 border-t border-line pt-2.5 text-sm text-metal-text underline-offset-4 group-hover:underline">
            Vezi cum lucrăm
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </p>
        </div>
      </div>
    </Link>
  );
}

/** The commission: the customer's own picture, redrawn in lines, in the sizes on offer. */
export function CommissionWall({ sizes }: { sizes: CatalogProduct[] }) {
  const product = sizes.find(({ panelColumns }) => panelColumns > 1) ?? sizes[0];
  const bySize = [...sizes].sort((a, b) => a.widthMm * a.heightMm - b.widthMm * b.heightMm);
  const steps = [
    ["Încarci imaginea", "O fotografie, un desen de copil, conturul unui loc drag sau semnătura cuiva."],
    [
      "O redesenăm din linii",
      "Umbrele devin hașuri, contururile devin linii simple. Dacă imaginea nu se pretează, îți scriem înainte să începem.",
    ],
    ["O gravăm și o montăm", "Plăcile se gravează una câte una și se montează pe stejar, cu plăcuța ta de dedicație."],
  ];
  return (
    <section id="comanda" className="scroll-mt-16 border-y border-line bg-surface">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:py-24">
        <div className="lamplit overflow-clip lg:col-span-6">
          <div aria-hidden="true" className="picture-rail" />
          <div className="flex justify-center px-6 pb-12 pt-20">
            <Link href={hrefOf(product)} className="hung block w-full max-w-md" aria-label={product.name}>
              <ArtPiece product={product} className="block h-auto w-full" />
            </Link>
          </div>
        </div>
        <div className="grid gap-8 lg:col-span-6 lg:pl-6">
          <h2 className="display text-h2">Fotografia ta, trasă în metal.</h2>
          <ol className="grid gap-5">
            {steps.map(([title, body], index) => (
              <li key={title} className="grid grid-cols-[2.5rem_1fr] gap-x-2 border-t border-line-strong pt-4">
                <span aria-hidden="true" className="display text-2xl text-metal-text">
                  {index + 1}
                </span>
                <div className="grid gap-1">
                  <h3 className="font-semibold">{title}</h3>
                  <p className="text-muted">{body}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="grid gap-3">
            <h3 className="font-semibold">Alege mărimea și încarcă imaginea</h3>
            <ul className="grid gap-2 sm:grid-cols-3">
              {bySize.map((size) => (
                <li key={size.slug}>
                  <Link
                    href={hrefOf(size)}
                    className="group grid h-full content-between gap-4 border border-line-strong p-4 transition-colors hover:border-accent hover:bg-raised"
                  >
                    <span
                      aria-hidden="true"
                      className="grid w-fit gap-[3px]"
                      style={{ gridTemplateColumns: `repeat(${size.panelColumns}, 1fr)` }}
                    >
                      {Array.from({ length: size.panelColumns * size.panelRows }, (_, index) => (
                        <span key={index} className="block size-3.5 bg-metal" />
                      ))}
                    </span>
                    <span className="grid gap-0.5">
                      <span className="text-sm text-muted">
                        {platesLabel(size)}, {sizeCm(size)}
                      </span>
                      <span className="flex items-center justify-between text-lg font-semibold">
                        {formatRon(size.priceBani)}
                        <ArrowRight
                          className="size-4 text-metal transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
