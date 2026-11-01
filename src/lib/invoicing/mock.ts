import "server-only";
import { rgb } from "pdf-lib";
import { formatRon } from "@/lib/format";
import { company } from "@/lib/server/company";
import { ACCENT, MUTED, newDocument, text, textWidth } from "@/lib/server/pdf";
import { invoiceLines, invoicePath, type InvoiceProvider } from "./types";

// Development / staging invoices: numbered from the order, drawn locally as a PDF and marked everywhere as having
// no fiscal value. Used whenever SmartBill is not configured, with INVOICING_MOCK_MODE=true, and for test orders.

const date = new Intl.DateTimeFormat("ro-RO", { day: "2-digit", month: "2-digit", year: "numeric" });

export const mockInvoicing: InvoiceProvider = {
  name: "mock",

  async createInvoice(order) {
    return { invoiceSeries: "TEST", invoiceNumber: order.number.slice(-6), pdfUrl: invoicePath(order.number) };
  },

  async getPdf(order) {
    const seller = company();
    const { pdf, font } = await newDocument();
    const page = pdf.addPage([595.28, 841.89]);
    const left = 48;
    const right = 595.28 - 48;

    page.drawRectangle({ x: 0, y: 800, width: 595.28, height: 42, color: rgb(0.62, 0.29, 0.19) });
    text(page, font, "FACTURĂ DE TEST — FĂRĂ VALOARE FISCALĂ (mod MOCK, SmartBill neconfigurat)", {
      x: left,
      y: 816,
      size: 10,
      color: rgb(1, 1, 1),
    });

    let y = 770;
    text(page, font, seller.brand.toUpperCase(), { x: left, y, size: 16, color: ACCENT });
    text(page, font, `Factura seria ${order.invoiceSeries ?? "TEST"} nr. ${order.invoiceNumber ?? order.number.slice(-6)}`, {
      x: 330,
      y,
      size: 12,
    });
    y -= 20;
    text(page, font, `Data: ${date.format(order.invoiceIssuedAt ?? order.paidAt ?? new Date())} · Comanda ${order.number}`, {
      x: 330,
      y,
      size: 9,
      color: MUTED,
    });

    y = 720;
    const columns = (title: string, rows: string[], x: number) => {
      let cursor = text(page, font, title, { x, y, size: 8, color: MUTED });
      for (const row of rows) cursor = text(page, font, row, { x, y: cursor, size: 9, maxWidth: 230 });
      return cursor;
    };
    const buyerCompany = order.customerType === "COMPANY";
    const after = Math.min(
      columns(
        "FURNIZOR",
        [seller.legalName, `CUI ${seller.cui}`, seller.regCom, `${seller.address}, ${seller.city}`, `jud. ${seller.county}`],
        left,
      ),
      columns(
        "CUMPĂRĂTOR",
        [
          buyerCompany ? (order.companyName ?? order.billingName) : order.billingName,
          ...(buyerCompany ? [`CUI ${order.companyCui ?? ""}`, order.companyRegCom ?? ""] : []),
          order.billingAddress,
          `${order.billingCity}, jud. ${order.billingCounty}`,
          order.email,
        ],
        330,
      ),
    );

    y = after - 24;
    page.drawLine({ start: { x: left, y: y + 14 }, end: { x: right, y: y + 14 }, thickness: 0.6, color: MUTED });
    text(page, font, "Denumire", { x: left, y, size: 8, color: MUTED });
    text(page, font, "Cant.", { x: 360, y, size: 8, color: MUTED });
    text(page, font, "Preț unitar", { x: 410, y, size: 8, color: MUTED });
    text(page, font, "Valoare", { x: 490, y, size: 8, color: MUTED });
    y -= 18;
    for (const line of invoiceLines(order)) {
      text(page, font, line.name, { x: left, y, size: 9, maxWidth: 300 });
      text(page, font, String(line.quantity), { x: 360, y, size: 9 });
      text(page, font, formatRon(line.unitBani), { x: 410, y, size: 9 });
      const total = formatRon(line.unitBani * line.quantity);
      text(page, font, total, { x: right - textWidth(font, total, 9), y, size: 9 });
      y -= 18;
    }
    page.drawLine({ start: { x: left, y: y + 8 }, end: { x: right, y: y + 8 }, thickness: 0.6, color: MUTED });
    y -= 14;
    const total = `Total: ${formatRon(order.totalBani)}`;
    text(page, font, total, { x: right - textWidth(font, total, 13), y, size: 13 });
    y -= 20;
    text(page, font, "Prețuri cu TVA inclus, acolo unde se aplică. Încasat integral cu cardul (Stripe).", {
      x: left,
      y,
      size: 8,
      color: MUTED,
    });
    text(page, font, "Document generat automat în mod de test. Factura fiscală reală se emite prin SmartBill după configurare.", {
      x: left,
      y: 60,
      size: 8,
      color: MUTED,
    });
    return pdf.save();
  },
};
