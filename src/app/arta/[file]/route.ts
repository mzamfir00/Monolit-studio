import { ARTWORK_KEYS, SAMPLE_ARTWORK, type ArtworkKey } from "@/lib/artwork-url";
import { artworkLines, linesToPath } from "@/lib/artworks";
import { artFieldMm } from "@/lib/blank-geometry";
import { MAX_PANELS_PER_SIDE } from "@/lib/workshop";

export const runtime = "nodejs";

const FILE = /^([a-z]+)-(\d{2,4})x(\d{2,4})-(inchis|deschis)-v\d+\.svg$/;
const KEYS: readonly string[] = [...ARTWORK_KEYS, SAMPLE_ARTWORK];
const STROKE = { inchis: "#33200d", deschis: "#f7ecd2" } as const;

/** Only the sizes an arrangement of plates can have are drawn, so arbitrary URLs cannot make the server work. */
const SIZES = new Set(
  Array.from({ length: MAX_PANELS_PER_SIDE ** 2 }, (_, index) => {
    const { w, h } = artFieldMm((index % MAX_PANELS_PER_SIDE) + 1, Math.floor(index / MAX_PANELS_PER_SIDE) + 1);
    return `${w}x${h}`;
  }),
);

/** GET /arta/{work}-{w}x{h}-{tone}-v{n}.svg → a Maison Burin drawing, one user unit per millimetre. See artworkUrl(). */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const match = FILE.exec((await params).file);
  if (!match || !KEYS.includes(match[1]) || !SIZES.has(`${match[2]}x${match[3]}`)) {
    return new Response("Not found", { status: 404 });
  }
  const [w, h] = [Number(match[2]), Number(match[3])];
  const path = linesToPath(artworkLines(match[1] as ArtworkKey | typeof SAMPLE_ARTWORK, w, h));
  const stroke = STROKE[match[4] as keyof typeof STROKE];
  return new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">` +
      `<path d="${path}" fill="none" stroke="${stroke}" stroke-width=".55" stroke-opacity=".9" stroke-linejoin="round"/></svg>`,
    {
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        // The file name carries a version, so the CDN and browsers may keep it.
        "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}
