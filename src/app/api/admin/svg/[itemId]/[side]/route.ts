import { getFont, initialsFrom, type FontKey } from "@/lib/engraving";
import { artPlateFilename, artPlates, buildArtPlateSvg } from "@/lib/gravostyle-art";
import { buildGravostyleSvg, gravostyleFilename, type ExportSide } from "@/lib/gravostyle-svg";
import { getOrderByItem, specForItem } from "@/lib/server/admin";
import { adminSession } from "@/lib/server/admin-auth";
import { getSymbol } from "@/lib/symbols";

export const runtime = "nodejs";

const SIDES: Record<string, ExportSide> = { fata: "front", verso: "back" };

const svgDownload = (svg: string, filename: string) =>
  new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });

/**
 * GET /api/admin/svg/{itemId}/fata|verso → Gravostyle-ready SVG sized in millimetres.
 * GET /api/admin/svg/{itemId}/placa-{n} → one plate of a Maison Burin work.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ itemId: string; side: string }> }) {
  if (!(await adminSession())) return Response.json({ error: "Neautorizat." }, { status: 401 });
  const { itemId, side: sideParam } = await params;
  const side = SIDES[sideParam];
  const plateNumber = Number(/^placa-(\d{1,2})$/.exec(sideParam)?.[1] ?? 0);
  if (!side && !plateNumber) {
    return Response.json({ error: "Fișierul trebuie să fie „fata”, „verso” sau „placa-N”." }, { status: 400 });
  }

  const order = await getOrderByItem(itemId);
  const item = order?.items.find((candidate) => candidate.id === itemId);
  if (!order || !item) return Response.json({ error: "Piesa nu există." }, { status: 404 });
  if (side === "back" && item.engravingSides !== "FRONT_AND_BACK") {
    return Response.json({ error: "Această piesă nu are gravură pe verso." }, { status: 404 });
  }
  const spec = specForItem(item);
  if (!spec) return Response.json({ error: "Lipsesc dimensiunile semifabricatului." }, { status: 422 });

  if (!side) {
    const plate = artPlates(spec).find((candidate) => candidate.number === plateNumber);
    if (!plate) return Response.json({ error: "Lucrarea nu are această placă." }, { status: 404 });
    const plateJob = { spec, plate, orderNumber: order.number, productName: item.productName, sketchName: item.sketchName };
    return svgDownload(buildArtPlateSvg(plateJob), artPlateFilename(plateJob));
  }

  const job = {
    spec,
    side,
    lines: side === "front" ? item.frontLines : item.backLines,
    font: getFont(item.fontKey as FontKey),
    symbol: getSymbol(item.symbolKey) ?? null,
    initials: initialsFrom(item.frontLines),
    // On a commission the picture belongs on the plates, not on the title plate.
    sketchName: spec.artwork ? null : item.sketchName,
    orderNumber: order.number,
    productName: item.productName,
  };
  return svgDownload(buildGravostyleSvg(job), gravostyleFilename(job));
}
