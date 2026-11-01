import { awbLabel } from "@/lib/courier";
import { adminSession } from "@/lib/server/admin-auth";

// Thermal AWB label (100 × 150 mm PDF) for printing in the workshop.

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  if (!(await adminSession())) return Response.json({ error: "Neautorizat" }, { status: 401 });
  try {
    const label = await awbLabel((await params).orderId);
    if (!label) return new Response("Comanda nu are un AWB generat din integrare.", { status: 404 });
    return new Response(Buffer.from(label.bytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="AWB-${label.awb}-${label.number}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("AWB label failed", error);
    return new Response("Eticheta nu poate fi descărcată acum de la curier. Încearcă din nou.", { status: 502 });
  }
}
