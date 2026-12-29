import { CUSTOM_ARTWORK, SAMPLE_ARTWORK, artworkUrl, type ArtworkKey } from "@/lib/artwork-url";
import { BLANK_GEOMETRY as G, artFieldMm, artOuterMm } from "@/lib/blank-geometry";
import type { CatalogProduct } from "@/lib/types";

// A Maison Burin work as an object: square metal plates on a dark oak board, one drawing across all of them.
// Everything is in millimetres (viewBox = outer size), so pieces drawn at the same scale compare truthfully.
// No hooks: the share images (og-image.tsx) call these as plain functions.

const ART = G.artPanel;
const PITCH = ART.plateMm + ART.gapMm;

export interface Arrangement {
  columns: number;
  rows: number;
}

/** Board and bare plates. */
export function ArtBoard({ columns, rows, fill, edge }: Arrangement & { fill: string; edge: string }) {
  const { w, h } = artOuterMm(columns, rows);
  return (
    <>
      <rect width={w} height={h} rx={1} fill="#2a1f18" />
      <rect
        x={1.2}
        y={1.2}
        width={w - 2.4}
        height={h - 2.4}
        rx={0.6}
        fill="none"
        stroke="rgba(255,225,190,0.16)"
        strokeWidth={0.8}
      />
      {Array.from({ length: columns * rows }, (_, index) => {
        const x = ART.boardMm + (index % columns) * PITCH;
        const y = ART.boardMm + Math.floor(index / columns) * PITCH;
        return (
          <g key={index}>
            <rect x={x + 0.8} y={y + 1.2} width={ART.plateMm} height={ART.plateMm} fill={edge} />
            <rect x={x} y={y} width={ART.plateMm} height={ART.plateMm} fill={fill} />
            <rect
              x={x + 0.25}
              y={y + 0.25}
              width={ART.plateMm - 0.5}
              height={ART.plateMm - 0.5}
              fill="none"
              stroke="rgba(255,255,255,0.4)"
              strokeWidth={0.5}
            />
          </g>
        );
      })}
    </>
  );
}

/** The drawing over the plates; board-coloured strips cover it where it crosses the gaps. */
export function ArtDrawing({
  columns,
  rows,
  artwork,
  imageUrl,
  path,
  bright = false,
}: Arrangement & {
  artwork: CatalogProduct["artwork"];
  /** Customer's picture, for commissions. */
  imageUrl?: string | null;
  /** Inline path data instead of the /arta file (share images cannot load it). */
  path?: string;
  /** Light lines, for plates with a dark patina. */
  bright?: boolean;
}) {
  const field = artFieldMm(columns, rows);
  const inset = ART.boardMm + (ART.plateMm - ART.engraveMm) / 2;
  const box = { x: inset, y: inset, width: field.w, height: field.h };
  const key: ArtworkKey | typeof SAMPLE_ARTWORK = !artwork || artwork === CUSTOM_ARTWORK ? SAMPLE_ARTWORK : artwork;
  const inner = artOuterMm(columns, rows);
  return (
    <>
      {imageUrl ? (
        <image
          href={imageUrl}
          {...box}
          preserveAspectRatio="xMidYMid slice"
          style={{ filter: "grayscale(1) contrast(1.35)", mixBlendMode: "multiply" }}
          opacity={0.82}
        />
      ) : path ? (
        <path
          d={path}
          transform={`translate(${inset} ${inset})`}
          fill="none"
          stroke={bright ? "#f7ecd2" : "#33200d"}
          strokeWidth={0.55}
          strokeOpacity={0.9}
        />
      ) : (
        <image href={artworkUrl(key, field.w, field.h, bright ? "deschis" : "inchis")} {...box} />
      )}
      {Array.from({ length: columns - 1 }, (_, i) => (
        <rect
          key={`c${i}`}
          x={ART.boardMm + (i + 1) * PITCH - ART.gapMm}
          y={ART.boardMm}
          width={ART.gapMm}
          height={inner.h - 2 * ART.boardMm}
          fill="#1d1510"
        />
      ))}
      {Array.from({ length: rows - 1 }, (_, i) => (
        <rect
          key={`r${i}`}
          x={ART.boardMm}
          y={ART.boardMm + (i + 1) * PITCH - ART.gapMm}
          width={inner.w - 2 * ART.boardMm}
          height={ART.gapMm}
          fill="#1d1510"
        />
      ))}
    </>
  );
}

const PLATE_FILL: Partial<Record<CatalogProduct["material"], [fill: string, edge: string]>> = {
  BRASS: ["url(#mg-brass)", "#6e5024"],
  COPPER: ["url(#mg-copper)", "#6b3218"],
  BRONZE: ["url(#mg-bronze)", "#4a3219"],
};

/** The mounted work's drawing, to place in an <svg> whose viewBox is the outer size in millimetres. */
export function ArtPieceBody({ product, path }: { product: CatalogProduct; path?: string }) {
  const { panelColumns: columns, panelRows: rows } = product;
  const [fill, edge] = PLATE_FILL[product.material] ?? PLATE_FILL.BRASS!;
  return (
    <>
      <ArtBoard columns={columns} rows={rows} fill={fill} edge={edge} />
      <ArtDrawing columns={columns} rows={rows} artwork={product.artwork} path={path} />
    </>
  );
}

/** The mounted work on its own, for the gallery wall and the cards. */
export function ArtPiece({ product, className }: { product: CatalogProduct; className?: string }) {
  const { w, h } = artOuterMm(product.panelColumns, product.panelRows);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={product.name} className={className}>
      <ArtPieceBody product={product} />
    </svg>
  );
}
