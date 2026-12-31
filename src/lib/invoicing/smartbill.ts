import "server-only";
import { invoiceLines, invoicePath, type InvoiceProvider, type OrderWithItems } from "./types";

// SmartBill Cloud REST API (https://api.smartbill.ro). SmartBill numbers the invoice in the configured series and,
// when e-Factura is enabled in the SmartBill account, reports it to ANAF's SPV.
//   SMARTBILL_USERNAME   account e-mail          SMARTBILL_TOKEN   API token (Contul meu → Integrări)
//   SMARTBILL_CIF        the seller's CIF        SMARTBILL_SERIES  invoice series, e.g. "BR"
//   SMARTBILL_TAX_NAME   VAT quota name (default "Normala")   SMARTBILL_TAX_PERCENT (default 21)

const API = () => (process.env.SMARTBILL_API_URL || "https://ws.smartbill.ro/SBORO/api").replace(/\/$/, "");

export const smartbillConfigured = () =>
  Boolean(
    process.env.SMARTBILL_USERNAME && process.env.SMARTBILL_TOKEN && process.env.SMARTBILL_CIF && process.env.SMARTBILL_SERIES,
  );

const authorization = () =>
  `Basic ${Buffer.from(`${process.env.SMARTBILL_USERNAME}:${process.env.SMARTBILL_TOKEN}`).toString("base64")}`;

const ron = (bani: number) => Math.round(bani) / 100;

function client(order: OrderWithItems) {
  const company = order.customerType === "COMPANY";
  return {
    name: company ? (order.companyName ?? order.billingName) : order.billingName,
    vatCode: company ? (order.companyCui ?? "") : "",
    regCom: company ? (order.companyRegCom ?? "") : "",
    isTaxPayer: Boolean(company && order.companyCui?.toUpperCase().startsWith("RO")),
    address: order.billingAddress,
    city: order.billingCity,
    county: order.billingCounty,
    country: "Romania",
    email: order.email,
    phone: order.phone,
    saveToDb: false,
  };
}

export const smartbill: InvoiceProvider = {
  name: "smartbill",

  async createInvoice(order) {
    const taxName = process.env.SMARTBILL_TAX_NAME || "Normala";
    const taxPercentage = Number(process.env.SMARTBILL_TAX_PERCENT || 21);
    const body = {
      companyVatCode: process.env.SMARTBILL_CIF,
      client: client(order),
      issueDate: new Date().toISOString().slice(0, 10),
      seriesName: process.env.SMARTBILL_SERIES,
      isDraft: false,
      currency: "RON",
      language: "RO",
      mentions: `Comanda ${order.number}, plătită online cu cardul.`,
      products: invoiceLines(order).map((line) => ({
        name: line.name,
        code: line.code ?? "",
        isDiscount: false,
        measuringUnitName: line.isService ? "serv" : "buc",
        currency: "RON",
        quantity: line.quantity,
        price: ron(line.unitBani),
        isTaxIncluded: true,
        taxName,
        taxPercentage,
        isService: line.isService,
        saveToDb: false,
      })),
      // Paid by card through Stripe: the invoice is issued as collected.
      payment: { value: ron(order.totalBani), type: "Card", isCash: false },
    };
    const response = await fetch(`${API()}/invoice`, {
      method: "POST",
      headers: { Authorization: authorization(), "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    });
    const result = (await response.json().catch(() => ({}))) as { errorText?: string; series?: string; number?: string };
    if (!response.ok || result.errorText || !result.number) {
      throw new Error(`SmartBill: ${result.errorText || `HTTP ${response.status}`}`);
    }
    return {
      invoiceSeries: result.series ?? String(process.env.SMARTBILL_SERIES),
      invoiceNumber: result.number,
      pdfUrl: invoicePath(order.number),
    };
  },

  async getPdf(order) {
    const query = new URLSearchParams({
      cif: String(process.env.SMARTBILL_CIF),
      seriesname: order.invoiceSeries ?? "",
      number: order.invoiceNumber ?? "",
    });
    const response = await fetch(`${API()}/invoice/pdf?${query}`, {
      headers: { Authorization: authorization(), Accept: "application/octet-stream" },
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) throw new Error(`SmartBill PDF: HTTP ${response.status}`);
    return new Uint8Array(await response.arrayBuffer());
  },
};
