import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ArtPiece } from "@/components/art/ArtPiece";
import { ProductVisual } from "@/components/product/ProductVisual";
import { ATELIERS } from "@/lib/branches";
import { cn, formatRon } from "@/lib/format";
import type { Branch, CatalogProduct } from "@/lib/types";

/** Each door is cut in its own atelier's geometry: frame and the wall behind the signature piece. */
const DOOR: Record<Branch, { frame: string; wall: string }> = {
  pet: {
    frame: "stitch rounded-3xl border border-accent/15 bg-panel",

    wall: "m-3 rounded-2xl bg-surface lg:rounded-t-full lg:rounded-b-2xl",
  },
  jewelry: { frame: "border-[0.5px] border-line-strong bg-panel lg:text-center", wall: "" },
  vault: { frame: "border border-line bg-surface", wall: "texture border-line bg-bg max-lg:border-l lg:border-t" },
  corporate: { frame: "border border-grid bg-bg", wall: "texture border-grid bg-panel max-lg:border-l lg:border-t" },
  art: { frame: "bg-bg", wall: "lamplit overflow-clip" },
};

export interface Door {
  branch: Branch;
  count: number;
  fromBani: number;
  signature: CatalogProduct;
}

/** The five ateliers side by side, each as its own shop front: a tall door on wide screens, a row on phones. */
export function AtelierDoors({ doors }: { doors: Door[] }) {
  return (
    <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
      {doors.map(({ branch, count, fromBani, signature }) => {
        const atelier = ATELIERS[branch];
        const style = DOOR[branch];
        return (
          <li key={branch} className="min-w-0">
            <Link
              href={atelier.href}
              data-branch={branch}
              className={cn(
                "group grid h-full grid-cols-[minmax(0,1fr)_8.5rem] text-ink lg:grid-cols-1 lg:grid-rows-[1fr_auto]",
                style.frame,
              )}
            >
              <span className="grid content-between gap-4 p-5 lg:gap-8 lg:p-6">
                <span className="grid gap-2">
                  <span className="wordmark whitespace-normal text-xl leading-tight xl:text-2xl">{atelier.name}</span>
                  <span className="text-sm text-muted">{atelier.category}</span>
                </span>
                <span className={cn("flex items-center gap-2 text-sm font-medium", branch === "jewelry" && "lg:justify-center")}>
                  {count} piese, de la {formatRon(fromBani)}
                  <ArrowRight
                    className="size-4 shrink-0 text-metal-text transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </span>
              <span className={cn("relative flex items-center justify-center lg:aspect-[4/5]", style.wall)}>
                {branch === "art" ? (
                  <>
                    <span aria-hidden="true" className="picture-rail absolute inset-x-0 top-0" />
                    <span className="hung block w-[82%] transition-transform duration-700 ease-out group-hover:translate-y-1">
                      <ArtPiece product={signature} className="block h-auto w-full" />
                    </span>
                  </>
                ) : (
                  <ProductVisual
                    product={signature}
                    className="w-full transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                )}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
