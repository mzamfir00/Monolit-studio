import type { Prisma } from "@/generated/prisma/client";

/** Everything an invoice needs: the order with its engraved pieces and accessories. */
export const invoiceOrderInclude = {
  items: { orderBy: { id: "asc" } },
  addons: { orderBy: { id: "asc" } },
} satisfies Prisma.OrderInclude;

export type OrderWithItems = Prisma.OrderGetPayload<{ include: typeof invoiceOrderInclude }>;

export interface InvoiceResult {
  invoiceSeries: string;
  invoiceNumber: string;
  /** Where the PDF is downloaded from (our own route; provider links may need credentials). */
  pdfUrl: string;
}

export interface InvoiceProvider {
  name: "smartbill" | "mock";
  createInvoice(order: OrderWithItems): Promise<InvoiceResult>;
  /** The invoice PDF for an issued invoice. */
  getPdf(order: OrderWithItems): Promise<Uint8Array>;
}

/** Our download route for an order's invoice (access is checked there). */
export const invoicePath = (orderNumber: string) => `/api/factura/${orderNumber}`;

/** One invoice line, shared by the providers: pieces, sketch vectorisation, accessories and transport. */
export interface InvoiceLine {
  name: string;
  code?: string;
  quantity: number;
  /** Per unit, VAT included, in bani. */
  unitBani: number;
  isService: boolean;
}

export function invoiceLines(order: OrderWithItems): InvoiceLine[] {
  const lines: InvoiceLine[] = [];
  for (const item of order.items) {
    lines.push({
      name: `${item.productName} — ${item.variantName} (gravură personalizată)`,
      code: item.blankSku,
      quantity: item.quantity,
      unitBani: item.unitPriceBani,
      isService: false,
    });
    if (item.setupFeeBani > 0) {
      lines.push({ name: `Vectorizare schiță — ${item.productName}`, quantity: 1, unitBani: item.setupFeeBani, isService: true });
    }
  }
  for (const addon of order.addons) {
    lines.push({ name: addon.name, code: addon.code, quantity: addon.quantity, unitBani: addon.unitPriceBani, isService: false });
  }
  if (order.shippingBani > 0) {
    lines.push({
      name: order.shippingMethod === "LOCKER_EASYBOX" ? "Transport Sameday Easybox" : "Transport prin curier",
      quantity: 1,
      unitBani: order.shippingBani,
      isService: true,
    });
  }
  return lines;
}
