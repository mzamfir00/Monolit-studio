import "server-only";
import { randomInt } from "node:crypto";
import { degrees, rgb } from "pdf-lib";
import { company } from "@/lib/server/company";
import { ACCENT, INK, MM, MUTED, newDocument, text, textWidth } from "@/lib/server/pdf";
import type { CourierAdapter } from "./adapter";
import type { Locker } from "./types";

// Courier stand-in for development and staging (no Sameday credentials, COURIER_MOCK_MODE=true, or a test order):
// a handful of clearly labelled test lockers, AWB numbers starting with TEST and a locally drawn 100 × 150 mm
// label. Nothing here reaches a real courier.

const TEST_LOCKERS: Locker[] = [
  ["T-B01", "București", "Sector 1", "Bd. Exemplu nr. 1", "010011"],
  ["T-B02", "București", "Sector 3", "Str. Atelierului nr. 12", "030167"],
  ["T-B03", "București", "Sector 6", "Bd. Test nr. 40", "060011"],
  ["T-IF1", "Ilfov", "Voluntari", "Str. Demonstrației nr. 5", "077190"],
  ["T-CJ1", "Cluj", "Cluj-Napoca", "Str. Exemplu nr. 7", "400001"],
  ["T-CJ2", "Cluj", "Florești", "Str. Probei nr. 3", "407280"],
  ["T-TM1", "Timiș", "Timișoara", "Bd. Test nr. 22", "300001"],
  ["T-IS1", "Iași", "Iași", "Str. Exemplu nr. 9", "700001"],
  ["T-CT1", "Constanța", "Constanța", "Bd. Demonstrației nr. 14", "900001"],
  ["T-BV1", "Brașov", "Brașov", "Str. Atelierului nr. 2", "500001"],
  ["T-SB1", "Sibiu", "Sibiu", "Str. Probei nr. 18", "550001"],
  ["T-PH1", "Prahova", "Ploiești", "Bd. Exemplu nr. 30", "100001"],
].map(([id, county, area, address, postalCode]) => ({
  id,
  name: `easybox de test · ${area}`,
  address,
  city: county === "București" ? "București" : area,
  county,
  postalCode,
}));

const fold = (value: string) => value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export const mockCourier: CourierAdapter = {
  name: "mock",
  courierName: "Curier de test",

  async searchLockers({ county, query }) {
    const words = fold(query ?? "")
      .split(/\s+/)
      .filter(Boolean);
    return TEST_LOCKERS.filter(
      (locker) =>
        (!county || locker.county === county) &&
        words.every((word) => fold(`${locker.name} ${locker.city} ${locker.address}`).includes(word)),
    );
  },

  async getLocker(id) {
    return TEST_LOCKERS.find((locker) => locker.id === id) ?? null;
  },

  async createAwb() {
    return { awbNumber: `TEST${randomInt(1e9, 1e10)}`, courierName: "Curier de test" };
  },

  async getLabel(awbNumber, request) {
    const seller = company();
    const { pdf, font } = await newDocument();
    const width = 100 * MM;
    const height = 150 * MM;
    const page = pdf.addPage([width, height]);
    const left = 5 * MM;
    const inner = width - 10 * MM;

    page.drawText("TEST", { x: 16 * MM, y: 40 * MM, size: 64, font, color: rgb(0.85, 0.85, 0.85), rotate: degrees(45) });
    page.drawRectangle({ x: 0, y: height - 10 * MM, width, height: 10 * MM, color: rgb(0.62, 0.29, 0.19) });
    text(page, font, "ETICHETĂ DE TEST — NU SE EXPEDIAZĂ", { x: left, y: height - 6.5 * MM, size: 8.5, color: rgb(1, 1, 1) });

    let y = height - 17 * MM;
    text(page, font, request.lockerId ? "EASYBOX · LOCKER NEXT DAY" : "LIVRARE LA DOMICILIU · 24H", {
      x: left,
      y,
      size: 9,
      color: ACCENT,
    });
    y -= 9 * MM;
    const awbSize = 20;
    text(page, font, awbNumber, { x: (width - textWidth(font, awbNumber, awbSize)) / 2, y, size: awbSize });
    // Placeholder bars (not a scannable barcode): the real label comes from the courier.
    y -= 13 * MM;
    for (let index = 0, x = left; x < width - left; index++) {
      const bar = 0.4 + ((awbNumber.charCodeAt(index % awbNumber.length) * (index + 7)) % 5) * 0.35;
      page.drawRectangle({ x, y, width: bar * MM, height: 10 * MM, color: INK });
      x += bar * MM + 0.55 * MM;
    }
    y -= 6 * MM;

    const block = (title: string, lines: string[]) => {
      page.drawLine({ start: { x: left, y: y + 3 * MM }, end: { x: width - left, y: y + 3 * MM }, thickness: 0.5, color: MUTED });
      y = text(page, font, title, { x: left, y, size: 7, color: MUTED });
      for (const line of lines) y = text(page, font, line, { x: left, y, size: 9, maxWidth: inner });
      y -= 2.5 * MM;
    };
    block("DESTINATAR", [
      request.recipientName,
      `Tel. ${request.phone}`,
      ...(request.lockerName ? [request.lockerName] : []),
      request.address,
      `${request.postalCode} ${request.city}, jud. ${request.county}`,
    ]);
    block("EXPEDITOR", [seller.legalName, `${seller.address}, ${seller.city}`, `Tel. ${seller.phone}`]);
    block("COLET", [
      `1 colet · ${request.weightKg.toFixed(1).replace(".", ",")} kg · ${request.contents}`,
      `Valoare declarată: ${request.declaredValueRon.toFixed(2).replace(".", ",")} RON · Ramburs: 0`,
      `Ref. comandă: ${request.orderNumber}`,
    ]);
    return pdf.save();
  },

  async cancelAwb() {},
};
