import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { ReactElement } from "react";
import { render } from "@react-email/render";
import type { Prisma } from "@/generated/prisma/client";
import OrderConfirmation, { orderConfirmationSubject } from "@/emails/OrderConfirmation";
import OrderShipped, { orderShippedSubject } from "@/emails/OrderShipped";
import ProductionStarted, { productionStartedSubject } from "@/emails/ProductionStarted";
import ReviewRequest, { reviewRequestSubject } from "@/emails/ReviewRequest";
import type { EmailBrand, EmailOrder, EmailProduction, EmailShipment } from "@/emails/types";
import { parseBlankSpec } from "@/lib/blank-spec";
import { ATELIERS } from "@/lib/branches";
import { addWorkingDays, courierTrackingUrl } from "@/lib/courier/tracking";
import { getFont, type FontKey } from "@/lib/engraving";
import { invoicePath } from "@/lib/invoicing/types";
import { SHIPPING_METHODS } from "@/lib/pricing";
import { db } from "@/lib/prisma";
import { absoluteUrl, siteUrl } from "@/lib/site";
import { getSymbol } from "@/lib/symbols";
import { ENGRAVING_METHODS, MACHINES } from "@/lib/workshop";
import { company } from "./company";
import { isEmailConfigured, sendEmail } from "./email";
import { isLivePayments } from "./payments";

// The four transactional e-mails of an order. Each goes out at most once: a timestamp on the order is claimed
// atomically before sending and released if the send fails, so the webhook, the success page and the cron can
// all ask for the same e-mail safely. Without Resend (RESEND_API_KEY / EMAIL_FROM) the e-mail is written to the
// server log instead and still marked as sent, so staging runs the full flow.

export type OrderEmail = "confirmation" | "production" | "shipped" | "review";

const SENT_AT = {
  confirmation: "confirmationEmailAt",
  production: "productionEmailAt",
  shipped: "shippedEmailAt",
  review: "reviewEmailAt",
} as const satisfies Record<OrderEmail, keyof Prisma.OrderWhereInput>;

/** When each e-mail is allowed: paid, on an M20, with an AWB, delivered. */
const READY: Record<OrderEmail, Prisma.OrderWhereInput> = {
  confirmation: { paidAt: { not: null } },
  production: { status: { in: ["ASSIGNED_TO_M20", "ENGRAVING"] } },
  shipped: { status: "SHIPPED", awbNumber: { not: null } },
  review: { status: "SHIPPED", shippedAt: { not: null } },
};

export const EMAIL_LABELS: Record<OrderEmail, string> = {
  confirmation: "Confirmarea comenzii",
  production: "Intrarea în atelier",
  shipped: "Expedierea (AWB)",
  review: "Cererea de recenzie",
};

const emailOrderInclude = {
  items: { orderBy: { id: "asc" }, include: { product: { select: { slug: true, engravingMethod: true } } } },
  addons: { orderBy: { id: "asc" } },
} satisfies Prisma.OrderInclude;

type OrderForEmail = Prisma.OrderGetPayload<{ include: typeof emailOrderInclude }>;

const dateFormat = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Europe/Bucharest",
});
const weekdayFormat = new Intl.DateTimeFormat("ro-RO", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "Europe/Bucharest",
});

function brand(): EmailBrand {
  const seller = company();
  return {
    brand: seller.brand,
    legalName: seller.legalName,
    cui: seller.cui,
    regCom: seller.regCom,
    address: `${seller.address}, ${seller.city}, jud. ${seller.county}`,
    email: seller.email,
    phone: seller.phone,
    siteUrl: siteUrl().origin,
  };
}

/** The customer's links carry the order's tracking key, so they open without signing in. */
const withKey = (path: string, order: { accessToken: string }) => absoluteUrl(`${path}?cheie=${order.accessToken}`);

function emailOrder(order: OrderForEmail): EmailOrder {
  const firstName = order.billingName.trim().split(/\s+/)[0] || order.billingName;
  const isLocker = order.shippingMethod === "LOCKER_EASYBOX";
  return {
    number: order.number,
    firstName,
    placedAt: dateFormat.format(order.paidAt ?? order.createdAt),
    trackingUrl: withKey(`/comanda/${order.number}`, order),
    invoiceUrl: order.invoiceNumber ? withKey(invoicePath(order.number), order) : null,
    invoiceLabel: order.invoiceNumber ? `${order.invoiceSeries ?? ""} ${order.invoiceNumber}`.trim() : null,
    pieces: order.items.map((item) => {
      const symbol = getSymbol(item.symbolKey);
      const front = item.frontLines.filter(Boolean).join(" / ");
      const isWork = item.branch === "art";
      const details: Array<[string, string]> = [
        [isWork ? "Plăcuță cu titlu" : "Față", front || (isWork ? "fără text" : "—")],
        ...(item.engravingSides === "FRONT_AND_BACK"
          ? [["Verso", item.backLines.filter(Boolean).join(" / ") || "—"] as [string, string]]
          : []),
        ...(front || !isWork ? [["Font", getFont(item.fontKey as FontKey).label] as [string, string]] : []),
        ...(item.sketchName
          ? [
              (isWork
                ? ["Imaginea ta", `${item.sketchName} (redesenată din linii)`]
                : ["Schiță proprie", `${item.sketchName} (vectorizată în atelier)`]) as [string, string],
            ]
          : []),
        ...(item.giftPackaging ? [["Ambalare", "Cutie rigidă cu inserție de catifea + certificat"] as [string, string]] : []),
      ];
      return {
        name: item.productName,
        variant: item.variantName,
        quantity: item.quantity,
        totalBani: item.lineTotalBani,
        atelier: ATELIERS[item.branch].name,
        details,
        symbol: symbol ? { name: symbol.name, imageUrl: absoluteUrl(`/api/simbol/${symbol.key}`) } : null,
        productUrl: item.product ? absoluteUrl(`/${item.branch}/produs/${item.product.slug}`) : null,
      };
    }),
    addons: order.addons.map((addon) => ({ name: addon.name, quantity: addon.quantity, totalBani: addon.lineTotalBani })),
    subtotalBani: order.subtotalBani,
    shippingBani: order.shippingBani,
    totalBani: order.totalBani,
    delivery: {
      method: isLocker
        ? `${SHIPPING_METHODS.LOCKER_EASYBOX.label}${order.lockerName ? ` · ${order.lockerName}` : ""}`
        : SHIPPING_METHODS.COURIER_STANDARD.label,
      recipient: order.shippingName,
      lines: [
        order.shippingAddress,
        `${order.shippingPostalCode} ${order.shippingCity}`.trim(),
        `jud. ${order.shippingCounty}`,
        `Tel. ${order.phone}`,
      ].filter(Boolean),
      isLocker,
    },
  };
}

function production(order: OrderForEmail): EmailProduction {
  const groups = new Map<string, EmailProduction["machines"][number]>();
  for (const item of order.items) {
    if (!item.assignedMachine) continue;
    const machine = MACHINES[item.assignedMachine];
    const method =
      ENGRAVING_METHODS[parseBlankSpec(item.blankSpec)?.engravingMethod ?? item.product?.engravingMethod ?? "DIAMOND_DRAG"];
    const key = `${machine.key}|${method.key}`;
    const group = groups.get(key) ?? {
      machine: machine.label,
      role: machine.role,
      method: method.label,
      methodNote: method.depthNote,
      pieces: [],
    };
    group.pieces.push(item.quantity > 1 ? `${item.productName} × ${item.quantity}` : item.productName);
    groups.set(key, group);
  }
  return { machines: [...groups.values()], stage: order.status === "ENGRAVING" ? "ENGRAVING" : "ASSIGNED_TO_M20" };
}

function shipment(order: OrderForEmail): EmailShipment {
  const shippedAt = order.shippedAt ?? new Date();
  const [from, to] = [addWorkingDays(shippedAt, 1), addWorkingDays(shippedAt, 2)];
  return {
    courier: order.courierName ?? "Curier",
    awb: order.awbNumber ?? "",
    courierTrackingUrl: courierTrackingUrl(order.courierName, order.awbNumber, order.courierProvider),
    expectedDelivery: `${weekdayFormat.format(from)} – ${weekdayFormat.format(to)}`,
  };
}

// ── Review opt-out (the only e-mail that is not strictly about the purchase) ───────────────────────

const optOutSignature = (email: string) =>
  createHmac("sha256", process.env.AUTH_SECRET || "dezvoltare-locala")
    .update(`optout|${email.toLowerCase()}`)
    .digest("base64url");

export function optOutUrl(email: string) {
  return absoluteUrl(`/api/dezabonare?e=${encodeURIComponent(email)}&t=${optOutSignature(email)}`);
}

export function verifyOptOut(email: string, signature: string) {
  const [expected, given] = [Buffer.from(optOutSignature(email)), Buffer.from(signature)];
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export async function recordOptOut(email: string) {
  const address = email.trim().toLowerCase();
  await db().emailOptOut.upsert({ where: { email: address }, create: { email: address }, update: {} });
}

function reviewUrl(order: OrderForEmail) {
  const configured = process.env.REVIEW_URL?.trim();
  if (configured) return configured;
  const subject = encodeURIComponent(`Recenzie pentru comanda ${order.number}`);
  return `mailto:${company().email}?subject=${subject}`;
}

// ── Rendering and sending ─────────────────────────────────────────────────────────────────────────

/** Subject and React element of one e-mail for an order (also used by the admin preview). */
function compose(kind: OrderEmail, order: OrderForEmail): { subject: string; element: ReactElement } {
  const data = { brand: brand(), order: emailOrder(order) };
  switch (kind) {
    case "confirmation":
      return { subject: orderConfirmationSubject(order), element: <OrderConfirmation {...data} /> };
    case "production":
      return { subject: productionStartedSubject(), element: <ProductionStarted {...data} production={production(order)} /> };
    case "shipped":
      return { subject: orderShippedSubject(order), element: <OrderShipped {...data} shipment={shipment(order)} /> };
    case "review":
      return {
        subject: reviewRequestSubject(data.brand.brand),
        element: <ReviewRequest {...data} review={{ reviewUrl: reviewUrl(order) }} />,
      };
  }
}

export async function renderOrderEmail(kind: OrderEmail, orderId: string) {
  const order = await db().order.findUnique({ where: { id: orderId }, include: emailOrderInclude });
  if (!order) return null;
  const { subject, element } = compose(kind, order);
  return { subject, to: order.email, html: await render(element), text: await render(element, { plainText: true }) };
}

export type SendResult = { ok: true; sent: boolean; logged?: boolean } | { error: string };

/**
 * Sends one e-mail of an order, once. `sent: false` means it was already sent, the order is not at that stage,
 * or (review) the customer opted out.
 */
export async function sendOrderEmail(orderId: string, kind: OrderEmail): Promise<SendResult> {
  // A paying customer's e-mail must not be ticked off as sent when it only reached the log.
  if (!isEmailConfigured() && isLivePayments()) return { error: "Resend nu este configurat (RESEND_API_KEY, EMAIL_FROM)." };
  const field = SENT_AT[kind];
  const { count } = await db().order.updateMany({
    where: { id: orderId, [field]: null, ...READY[kind] },
    data: { [field]: new Date() },
  });
  if (count === 0) return { ok: true, sent: false };

  try {
    const order = await db().order.findUniqueOrThrow({ where: { id: orderId }, include: emailOrderInclude });
    if (kind === "review" && (await db().emailOptOut.findUnique({ where: { email: order.email.toLowerCase() } }))) {
      return { ok: true, sent: false };
    }
    const { subject, element } = compose(kind, order);
    const [html, text] = await Promise.all([render(element), render(element, { plainText: true })]);
    const headers =
      kind === "review"
        ? { "List-Unsubscribe": `<${optOutUrl(order.email)}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" }
        : undefined;

    if (!isEmailConfigured()) {
      console.info(`[e-mail · jurnal] ${EMAIL_LABELS[kind]} → ${order.email} · „${subject}” (Resend nu este configurat)`);
      return { ok: true, sent: true, logged: true };
    }
    await sendEmail({ to: order.email, subject, html, text, headers });
    return { ok: true, sent: true };
  } catch (error) {
    console.error(`E-mail "${kind}" failed for order ${orderId}`, error);
    await db().order.update({ where: { id: orderId }, data: { [field]: null } });
    return { error: error instanceof Error ? error.message.slice(0, 300) : "Trimiterea a eșuat." };
  }
}

/** E-mail that matches the order's current station (production or shipping), if not sent yet. */
export async function notifyStatusChange(orderId: string) {
  const order = await db().order.findUnique({ where: { id: orderId }, select: { status: true } });
  if (!order) return;
  if (order.status === "ASSIGNED_TO_M20" || order.status === "ENGRAVING") await sendOrderEmail(orderId, "production");
  if (order.status === "SHIPPED") await sendOrderEmail(orderId, "shipped");
}

/** Days after shipping before the review request (≈ 2 working days in transit + a week of wearing it). */
export const REVIEW_AFTER_DAYS = 9;
/** Orders shipped longer ago than this are never asked (e.g. when the cron is first switched on). */
const REVIEW_WINDOW_DAYS = 45;

/** Review requests that are due; called by the daily cron. */
export async function sendDueReviewRequests() {
  const now = Date.now();
  const due = await db().order.findMany({
    where: {
      status: "SHIPPED",
      reviewEmailAt: null,
      isSimulated: false,
      shippedAt: { lte: new Date(now - REVIEW_AFTER_DAYS * 86_400_000), gte: new Date(now - REVIEW_WINDOW_DAYS * 86_400_000) },
    },
    select: { id: true },
    take: 50,
  });
  let sent = 0;
  for (const order of due) {
    const result = await sendOrderEmail(order.id, "review");
    if ("ok" in result && result.sent) sent++;
  }
  return { due: due.length, sent };
}
