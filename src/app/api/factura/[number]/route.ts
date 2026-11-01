import { invoicePdf } from "@/lib/invoicing";
import { db } from "@/lib/prisma";
import { adminSession } from "@/lib/server/admin-auth";
import { currentCustomer } from "@/lib/server/customer-auth";
import { ORDER_NUMBER_PATTERN, sameSecret } from "@/lib/server/orders";

// Invoice PDF of an order. Readable by the owner, by the customer account that placed the order, or with the
// order's tracking key (?cheie=…, the link in the e-mails), never by order number alone.

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const notFound = () => new Response("Factura nu există sau nu ai acces la ea.", { status: 404 });

export async function GET(request: Request, { params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  if (!ORDER_NUMBER_PATTERN.test(number)) return notFound();
  const order = await db().order.findUnique({
    where: { number },
    select: { accessToken: true, userId: true, invoiceNumber: true },
  });
  if (!order?.invoiceNumber) return notFound();

  const key = new URL(request.url).searchParams.get("cheie");
  const allowed =
    (key !== null && sameSecret(order.accessToken, key)) ||
    (order.userId !== null && (await currentCustomer())?.id === order.userId) ||
    (await adminSession()) !== null;
  if (!allowed) return notFound();

  try {
    const invoice = await invoicePdf(number);
    if (!invoice) return notFound();
    const filename = `Factura-${invoice.order.invoiceSeries ?? ""}${invoice.order.invoiceNumber}-${number}.pdf`;
    return new Response(Buffer.from(invoice.bytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${filename.replace(/[^\w.-]/g, "_")}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
        "X-Robots-Tag": "noindex",
      },
    });
  } catch (error) {
    console.error("Invoice PDF failed", number, error);
    return new Response("Factura nu poate fi descărcată acum. Încearcă din nou în câteva minute.", { status: 502 });
  }
}
