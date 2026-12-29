// The artworks of Maison Burin by name, and where the storefront loads their drawings from. Kept apart from the
// drawing engine (src/lib/artworks.ts) so client components never bundle it.

export const ARTWORK_KEYS = ["creste", "nivel", "bradet", "marea", "eclipsa", "inele", "feriga", "interferenta"] as const;
export type ArtworkKey = (typeof ARTWORK_KEYS)[number];

/** Commission: the plates carry the customer's own picture instead of a work from the collection. */
export const CUSTOM_ARTWORK = "comanda";

/** Stand-in drawing shown on commission products until the customer uploads a picture. */
export const SAMPLE_ARTWORK = "desen";

export const ARTWORK_LABELS: Record<ArtworkKey | typeof CUSTOM_ARTWORK, string> = {
  creste: "Creste",
  nivel: "Curbe de nivel",
  bradet: "Brădet",
  marea: "Marea",
  eclipsa: "Eclipsă",
  inele: "Inele de creștere",
  feriga: "Ferigă",
  interferenta: "Interferență",
  [CUSTOM_ARTWORK]: "Imaginea clientului",
};

export const isArtworkKey = (value: unknown): value is ArtworkKey => (ARTWORK_KEYS as readonly unknown[]).includes(value);

/** Change when a drawing changes: the files are cached for a year. */
const ARTWORK_VERSION = 1;

export const artworkUrl = (
  key: ArtworkKey | typeof SAMPLE_ARTWORK,
  widthMm: number,
  heightMm: number,
  tone: "inchis" | "deschis" = "inchis",
) => `/arta/${key}-${widthMm}x${heightMm}-${tone}-v${ARTWORK_VERSION}.svg`;
