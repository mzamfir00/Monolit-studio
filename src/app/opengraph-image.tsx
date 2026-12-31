import { ATELIERS } from "@/lib/branches";
import { BRAND_NAME } from "@/lib/brand";
import { getFeaturedProducts } from "@/lib/server/catalog";
import { OG_SIZE, renderOgImage } from "@/lib/server/og-image";

export const alt = `${BRAND_NAME} — atelier de gravură mecanică`;
export const size = OG_SIZE;
export const contentType = "image/png";
export const dynamic = "force-dynamic";

export default async function Image() {
  const [signature] = await getFeaturedProducts().catch(() => []);
  return renderOgImage({
    atelier: "umbrella",
    kicker: BRAND_NAME,
    title: "Gravură mecanică, pentru o viață întreagă.",
    detail: ATELIERS.umbrella.seoDescription,
    product: signature,
  });
}
