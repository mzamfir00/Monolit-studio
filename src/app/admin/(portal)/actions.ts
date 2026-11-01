"use server";

import { revalidatePath } from "next/cache";
import type { Machine } from "@/generated/prisma/client";
import { CourierError, cancelAwb, generateAwb } from "@/lib/courier";
import { issueInvoice } from "@/lib/invoicing";
import { AdminActionError, assignMachine, confirmShipment, moveOrder, setUrgent, shipOrder } from "@/lib/server/admin";
import { requireAdmin } from "@/lib/server/admin-auth";
import { afterStatusChange } from "@/lib/server/fulfilment";
import { notifyStatusChange, sendOrderEmail, type OrderEmail } from "@/lib/server/notifications";

export interface ActionResult {
  error?: string;
  ok?: boolean;
  message?: string;
}

async function run(task: () => Promise<void | string>): Promise<ActionResult> {
  await requireAdmin();
  let message: string | undefined;
  try {
    message = (await task()) ?? undefined;
  } catch (error) {
    if (error instanceof AdminActionError || error instanceof CourierError) return { error: error.message };
    console.error("Admin action failed", error);
    const detail = error instanceof Error && /Sameday|SmartBill/.test(error.message) ? ` (${error.message.slice(0, 200)})` : "";
    return { error: `Operațiunea nu a reușit. Reîncarcă pagina și încearcă din nou.${detail}` };
  }
  // The customer's tracking page reads the order live; the admin pages are refreshed here.
  revalidatePath("/admin", "layout");
  return { ok: true, message };
}

/** Station move, then the e-mail that belongs to the new station (production started), after the response. */
export async function advanceOrder(orderId: string): Promise<ActionResult> {
  return run(async () => {
    await moveOrder(orderId, 1);
    afterStatusChange(orderId, notifyStatusChange);
  });
}

export async function revertOrder(orderId: string): Promise<ActionResult> {
  return run(() => moveOrder(orderId, -1));
}

export async function shipOrderAction(orderId: string, _previous: ActionResult, formData: FormData): Promise<ActionResult> {
  return run(async () => {
    await shipOrder(orderId, String(formData.get("courierName") ?? ""), String(formData.get("awbNumber") ?? ""));
    afterStatusChange(orderId, notifyStatusChange);
  });
}

export async function generateAwbAction(orderId: string): Promise<ActionResult> {
  return run(async () => {
    const awb = await generateAwb(orderId);
    return `AWB ${awb.awbNumber} generat (${awb.courierName}).`;
  });
}

export async function cancelAwbAction(orderId: string): Promise<ActionResult> {
  return run(() => cancelAwb(orderId));
}

export async function confirmShipmentAction(orderId: string): Promise<ActionResult> {
  return run(async () => {
    await confirmShipment(orderId);
    afterStatusChange(orderId, notifyStatusChange);
  });
}

/** Issues (or retries) the invoice of a paid order. */
export async function issueInvoiceAction(orderId: string): Promise<ActionResult> {
  return run(async () => {
    const result = await issueInvoice(orderId);
    if ("error" in result) throw new AdminActionError(`Factura nu a fost emisă: ${result.error}`);
  });
}

const EMAILS: OrderEmail[] = ["confirmation", "production", "shipped", "review"];

/** Sends one of the order's e-mails now, if it has not gone out yet and the order is at that stage. */
export async function sendEmailAction(orderId: string, kind: OrderEmail): Promise<ActionResult> {
  return run(async () => {
    if (!EMAILS.includes(kind)) throw new AdminActionError("Tip de e-mail necunoscut.");
    const result = await sendOrderEmail(orderId, kind);
    if ("error" in result) throw new AdminActionError(`E-mailul nu a plecat: ${result.error}`);
    if (!result.sent) throw new AdminActionError("E-mailul a fost deja trimis sau comanda nu este în etapa potrivită.");
    return result.logged ? "Resend nu este configurat: e-mailul a fost scris în jurnalul serverului." : "E-mail trimis.";
  });
}

export async function assignMachineAction(itemId: string, machine: Machine): Promise<ActionResult> {
  return run(() => assignMachine(itemId, machine));
}

export async function toggleUrgent(orderId: string, urgent: boolean): Promise<ActionResult> {
  return run(() => setUrgent(orderId, urgent));
}
