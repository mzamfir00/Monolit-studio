// Gravostyle export for Maison Burin. A work larger than the M20's table is engraved plate by plate, so each
// plate gets its own file: the canvas is the plate's engraving area in millimetres, the GRAVURA layer holds the
// part of the drawing that falls on it as open single-stroke lines for the diamond, and GHID the plate's outline.
// The drawing continues behind the gaps, so the plates line up once mounted.

import { CUSTOM_ARTWORK, isArtworkKey } from "./artwork-url";
import { artworkLines, clipLines, linesToPath } from "./artworks";
import { BLANK_GEOMETRY, artFieldMm, artPanelFrame } from "./blank-geometry";
import type { BlankSpec } from "./blank-spec";
import { GUIDE_COLOR, mm, roundedRect, xml } from "./gravostyle-svg";

const ART = BLANK_GEOMETRY.artPanel;

export interface ArtPlate {
  /** 1-based, left to right and top to bottom. */
  number: number;
  column: number;
  row: number;
}

/** The plates of a work in engraving order; empty for every other piece. */
export function artPlates(spec: Pick<BlankSpec, "artwork" | "panelColumns" | "panelRows"> | null | undefined): ArtPlate[] {
  if (!spec?.artwork) return [];
  const columns = spec.panelColumns ?? 1;
  return Array.from({ length: columns * (spec.panelRows ?? 1) }, (_, index) => ({
    number: index + 1,
    column: index % columns,
    row: Math.floor(index / columns),
  }));
}

export interface ArtPlateJob {
  spec: BlankSpec;
  plate: ArtPlate;
  orderNumber: string;
  productName: string;
  sketchName?: string | null;
}

export function buildArtPlateSvg({ spec, plate, orderNumber, productName, sketchName }: ArtPlateJob): string {
  const size = ART.engraveMm;
  const margin = (ART.plateMm - ART.engraveMm) / 2;
  const columns = spec.panelColumns ?? 1;
  const rows = spec.panelRows ?? 1;
  const field = artFieldMm(columns, rows);
  const frame = artPanelFrame(plate.column, plate.row);
  const lines = isArtworkKey(spec.artwork)
    ? clipLines(artworkLines(spec.artwork, field.w, field.h), frame).map((line) =>
        line.map(([x, y]): [number, number] => [x - frame.x, y - frame.y]),
      )
    : [];
  const position = `placa ${plate.number} din ${columns * rows} (coloana ${plate.column + 1}, rândul ${plate.row + 1})`;
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}mm" height="${size}mm" viewBox="0 0 ${size} ${size}" overflow="visible">`,
    `  <title>${xml(`${orderNumber} · ${productName} · ${position}`)}</title>`,
    `  <desc>${xml(
      `Zonă de gravură ${size} × ${size} mm pe o placă de ${ART.plateMm} × ${ART.plateMm} mm · semifabricat ${spec.blankSku} · ` +
        (spec.artwork === CUSTOM_ARTWORK
          ? `imaginea clientului${sketchName ? ` (${sketchName})` : ""} se vectorizează manual la ${mm(field.w)} × ${mm(field.h)} mm; ` +
            `placa acoperă porțiunea de la x ${mm(frame.x)} mm, y ${mm(frame.y)} mm · `
          : `linii deschise, o singură trecere cu vârful de diamant · `) +
        `stratul GHID (cyan) nu se gravează.`,
    )}</desc>`,
    `  <g id="GHID" fill="none" stroke="${GUIDE_COLOR}" stroke-width="0.1">`,
    `    <path id="contur-placa" d="${roundedRect(-margin, -margin, ART.plateMm, ART.plateMm, 0)}"/>`,
    `    <rect id="zona-gravura" x="0" y="0" width="${size}" height="${size}" stroke-dasharray="0.6 0.4"/>`,
    `  </g>`,
    `  <g id="GRAVURA" fill="none" stroke="#000000" stroke-width="0.1" stroke-linecap="round" stroke-linejoin="round">`,
    ...(lines.length > 0 ? [`    <path d="${linesToPath(lines, 2)}"/>`] : []),
    `  </g>`,
    `</svg>`,
    "",
  ].join("\n");
}

export const artPlateFilename = ({ orderNumber, spec, plate }: Pick<ArtPlateJob, "orderNumber" | "spec" | "plate">) =>
  `${orderNumber}_${spec.blankSku}_placa-${String(plate.number).padStart(2, "0")}_c${plate.column + 1}r${plate.row + 1}_${ART.engraveMm}x${ART.engraveMm}mm.svg`;
