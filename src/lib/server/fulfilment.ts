import "server-only";
import { after } from "next/server";
import type { Prisma } from "@/generated/prisma/client";
import { issueInvoice } from "@/lib/invoicing";
import { db } from "@/lib/prisma";
import { sendDueReviewRequests, sendOrderEmail } from "./notifications";

// What happens once an order is paid, after the response has gone out: the fiscal invoice, then the confirmation
// e-mail (which links to it). Both steps are idempotent, so every path that confirms a payment (Stripe webhook,
// success page, payment simulation, daily cron) can call this without double invoices or double e-mails.

export async function fulfilPaidOrder(orderId: string) {
  const invoice = await issueInvoice(orderId);
  if ("error" in invoice) console.error(`Order ${orderId}: invoice not issued, the confirmation goes out without it`);
  await sendOrderEmail(orderId, "confirmation");
}

/** Runs fulfilPaidOrder after the current request has been answered (Stripe expects a fast webhook response). */
export function afterOrderPaid(orderId: string) {
  after(async () => {
    try {
      await fulfilPaidOrder(orderId);
    } catch (error) {
      console.error(`Fulfilment failed for order ${orderId}`, error);
    }
  });
}

/** Status-change e-mail (production / shipped), sent after the response. */
export function afterStatusChange(orderId: string, task: (orderId: string) => Promise<unknown>) {
  after(async () => {
    try {
      await task(orderId);
    } catch (error) {
      console.error(`Status e-mail failed for order ${orderId}`, error);
    }
  });
}

/** Invoices are owed for any paid order; a missing one is issued up to two weeks later. */
const INVOICE_SWEEP_DAYS = 14;
/** A confirmation is only useful while it is news: after two days the shipped e-mail says more. */
const CONFIRMATION_SWEEP_DAYS = 2;
const SETTLE_MS = 15 * 60 * 1000;

/**
 * Daily safety net: paid orders whose post-payment work never ran (a lost background task) get it now, and review
 * requests that are due go out. Orders whose invoice failed are left to the owner, who sees the error in the admin
 * and retries by hand, so a provider outage can never produce a duplicate invoice.
 */
export async function dailySweep() {
  const now = Date.now();
  const settled = new Date(now - SETTLE_MS);
  const paid: Prisma.OrderWhereInput = { status: { notIn: ["PENDING_PAYMENT", "CANCELLED"] } };
  const [invoices, confirmations] = await Promise.all([
    db().order.findMany({
      where: {
        ...paid,
        paidAt: { gte: new Date(now - INVOICE_SWEEP_DAYS * 86_400_000), lte: settled },
        invoiceNumber: null,
        invoiceClaimedAt: null,
        invoiceError: null,
      },
      select: { id: true },
      take: 100,
    }),
    db().order.findMany({
      where: {
        ...paid,
        paidAt: { gte: new Date(now - CONFIRMATION_SWEEP_DAYS * 86_400_000), lte: settled },
        confirmationEmailAt: null,
      },
      select: { id: true },
      take: 100,
    }),
  ]);
  for (const order of invoices) await issueInvoice(order.id);
  for (const order of confirmations) await sendOrderEmail(order.id, "confirmation");
  const reviews = await sendDueReviewRequests();
  return { invoices: invoices.length, confirmations: confirmations.length, reviews };
}
