import "server-only";
import { db } from "@/lib/prisma";
import { isLivePayments } from "@/lib/server/payments";
import { mockInvoicing } from "./mock";
import { smartbill, smartbillConfigured } from "./smartbill";
import { invoiceOrderInclude, type InvoiceProvider, type OrderWithItems } from "./types";

export { invoicePath } from "./types";

/**
 * SmartBill when it is configured, the mock otherwise (or with INVOICING_MOCK_MODE=true). Orders paid through the
 * payment simulation always use the mock, so test orders never produce fiscal invoices.
 */
export function invoicingFor(order: Pick<OrderWithItems, "isSimulated" | "invoiceProvider">): InvoiceProvider {
  if (order.invoiceProvider === "mock" || order.isSimulated) return mockInvoicing;
  if (order.invoiceProvider === "smartbill") return smartbill;
  return (process.env.INVOICING_MOCK_MODE === "true" && !isLivePayments()) || !smartbillConfigured() ? mockInvoicing : smartbill;
}

const NOT_CONFIGURED = "SmartBill nu este configurat (SMARTBILL_*), iar comanda este plătită real.";

const CLAIM_TTL_MS = 10 * 60 * 1000;

/**
 * Issues the invoice of a paid order exactly once. A claim on the row stops the Stripe webhook and the success page
 * from issuing two; a failed attempt records the error and releases the claim so it can be retried from the admin.
 * With live payments a missing SmartBill leaves the order without an invoice instead of handing a paying customer a
 * test one; no error is stored, so the daily job issues it once SmartBill is configured.
 */
export async function issueInvoice(orderId: string): Promise<{ ok: true } | { error: string }> {
  if (isLivePayments() && !smartbillConfigured()) {
    const order = await db().order.findUnique({ where: { id: orderId }, select: { isSimulated: true, invoiceNumber: true } });
    if (order && !order.isSimulated && !order.invoiceNumber) return { error: NOT_CONFIGURED };
  }
  const { count } = await db().order.updateMany({
    where: {
      id: orderId,
      invoiceNumber: null,
      paidAt: { not: null },
      OR: [{ invoiceClaimedAt: null }, { invoiceClaimedAt: { lt: new Date(Date.now() - CLAIM_TTL_MS) } }],
    },
    data: { invoiceClaimedAt: new Date() },
  });
  if (count === 0) return { ok: true }; // already issued, in progress, or not paid

  const order = await db().order.findUniqueOrThrow({ where: { id: orderId }, include: invoiceOrderInclude });
  const provider = invoicingFor(order);
  try {
    const invoice = await provider.createInvoice(order);
    await db().order.update({
      where: { id: orderId },
      data: {
        invoiceProvider: provider.name,
        invoiceSeries: invoice.invoiceSeries,
        invoiceNumber: invoice.invoiceNumber,
        invoicePdfUrl: invoice.pdfUrl,
        invoiceIssuedAt: new Date(),
        invoiceError: null,
      },
    });
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message.slice(0, 300) : "Eroare necunoscută";
    console.error("Invoice failed", orderId, error);
    await db().order.update({ where: { id: orderId }, data: { invoiceError: message, invoiceClaimedAt: null } });
    return { error: message };
  }
}

/** The PDF of an issued invoice, from the provider that issued it. */
export async function invoicePdf(orderNumber: string) {
  const order = await db().order.findUnique({ where: { number: orderNumber }, include: invoiceOrderInclude });
  if (!order?.invoiceNumber) return null;
  return { order, bytes: await invoicingFor(order).getPdf(order) };
}
