// Millimetre geometry of each blank family that is not part of the product data (holes, lids, mounted plates).
// Shared by the storefront drawing (ProductVisual) and the Gravostyle export guide, so both agree.

export const BLANK_GEOMETRY = {
  hexTag: { holeFromTopMm: 6.5, holeDiameterMm: 4, engraveOffsetYMm: 1.1 },
  keyfob: { holeFromLeftMm: 9, holeDiameterMm: 5.2, engraveFromLeftMm: 17 },
  lighter: { lidHeightMm: 19, cornerRadiusMm: 3.5 },
  cardholder: { bandFromLeftMm: 5, bandWidthMm: 8, cornerRadiusMm: 2 },
  flask: { capWidthMm: 30, capHeightMm: 12, shoulderDropMm: 2.5, shoulderMm: 24 },
  spoon: { bowlLengthMm: 42, paddleHalfWidthMm: 7, engraveEndInsetMm: 5 },
  cufflinks: { cornerRadiusMm: 1.6 },
  boneTag: { knobRadiusMm: 6.2, holeDiameterMm: 3.4 },
  roundTag: { holeFromTopMm: 3, holeDiameterMm: 2.6 },
  bar: { cornerRadiusMm: 1.2, holeInsetMm: 2.2, holeDiameterMm: 1.6 },
  martisor: { holeFromTopMm: 2.6, holeDiameterMm: 1.8 },
  /** Opener bite and hex slot at the left end, engraving on the solid right end. */
  multitool: { cornerRadiusMm: 5, openerWidthMm: 14, hexMm: 6.4, engraveFromRightMm: 5 },
  dogTag: { holeFromLeftMm: 5, holeDiameterMm: 3.4, engraveOffsetXMm: 2.5 },
  /** Open ring that holds the customer's own entry tag, with the engraved bridge below it. */
  tagFrame: { ringDiameterMm: 38, openingDiameterMm: 30, engraveFromBottomMm: 3 },
  /** Flat facet on the front of the cup. */
  cup: { engraveFromTopMm: 40 },
  wallPlate: { cornerRadiusMm: 2, screwInsetMm: 6, screwDiameterMm: 3.6 },
  /** Maison Burin: square plates on a dark oak board, plus the engraved title plate. */
  artPanel: { plateMm: 96, engraveMm: 94, gapMm: 4, boardMm: 18, cartelWidthMm: 60, cartelHeightMm: 20 },
  /** Engraved plate mounted on a larger object (the plate is the workshop blank). */
  plates: {
    "bowl-stand": { widthMm: 80, heightMm: 20 },
    collar: { widthMm: 50, heightMm: 14 },
    plaque: { widthMm: 150, heightMm: 100 },
    nameplate: { widthMm: 200, heightMm: 50 },
  },
} as const;

const ART = BLANK_GEOMETRY.artPanel;
const PITCH = ART.plateMm + ART.gapMm;

/** Size of the picture that runs across an arrangement of plates (the drawing continues behind the gaps). */
export const artFieldMm = (columns: number, rows: number) => ({
  w: columns * PITCH - ART.gapMm - (ART.plateMm - ART.engraveMm),
  h: rows * PITCH - ART.gapMm - (ART.plateMm - ART.engraveMm),
});

/** Outer size of the mounted work, board included. */
export const artOuterMm = (columns: number, rows: number) => ({
  w: columns * PITCH - ART.gapMm + 2 * ART.boardMm,
  h: rows * PITCH - ART.gapMm + 2 * ART.boardMm,
});

/** The part of the picture a plate carries (0-based column and row), in picture coordinates. */
export const artPanelFrame = (column: number, row: number) => ({
  x: column * PITCH,
  y: row * PITCH,
  w: ART.engraveMm,
  h: ART.engraveMm,
});

/** Bone silhouette centred on (cx, cy); one path, so its metal gradient runs unbroken. */
export function bonePath(cx: number, cy: number, w: number, h: number, scale = 1): string {
  const r = BLANK_GEOMETRY.boneTag.knobRadiusMm * scale;
  const knobX = w / 2 - r;
  const knobY = h / 2 - r;
  const waist = h * 0.29;
  const notch = w / 2 - (r - Math.sqrt(Math.max(0, r * r - knobY * knobY)));
  const neck = knobX - Math.sqrt(Math.max(0, r * r - (waist - knobY) ** 2));
  const n = (value: number) => Math.round(value * 1000) / 1000;
  const p = (x: number, y: number) => `${n(cx + x)} ${n(cy + y)}`;
  const arc = `A${n(r)} ${n(r)} 0 1 1 `;
  return (
    `M${p(-neck, -waist)}L${p(neck, -waist)}${arc}${p(notch, 0)}${arc}${p(neck, waist)}` +
    `L${p(-neck, waist)}${arc}${p(-notch, 0)}${arc}${p(-neck, -waist)}Z`
  );
}
