import { adminSession } from "@/lib/server/admin-auth";
import { renderOrderEmail, type OrderEmail } from "@/lib/server/notifications";

// Owner preview of an order's e-mail exactly as the customer receives it (nothing is sent).

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const KINDS: OrderEmail[] = ["confirmation", "production", "shipped", "review"];

export async function GET(_request: Request, { params }: { params: Promise<{ orderId: string; kind: string }> }) {
  if (!(await adminSession())) return Response.json({ error: "Neautorizat" }, { status: 401 });
  const { orderId, kind } = await params;
  if (!KINDS.includes(kind as OrderEmail)) return new Response("Tip de e-mail necunoscut.", { status: 404 });
  const email = await renderOrderEmail(kind as OrderEmail, orderId);
  if (!email) return new Response("Comanda nu există.", { status: 404 });
  const banner = `<div style="font:13px Arial,sans-serif;background:#181818;color:#F7F5F0;padding:10px 16px">Previzualizare · către ${email.to.replace(/[<>&]/g, "")} · subiect: „${email.subject.replace(/[<>&]/g, "")}”</div>`;
  return new Response(email.html.replace(/<body([^>]*)>/, `<body$1>${banner}`), {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}
