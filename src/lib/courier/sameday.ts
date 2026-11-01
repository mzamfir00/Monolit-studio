import "server-only";
import type { AwbResult, Locker, ShipmentRequest } from "./types";
import { matchCounty } from "@/lib/checkout";
import type { CourierAdapter } from "./adapter";

// Sameday Courier API (https://api.sameday.ro; demo: https://sameday-api.demo.zitec.com). Configure
// SAMEDAY_USERNAME and SAMEDAY_PASSWORD (API user from the Sameday account manager). Optional overrides:
// SAMEDAY_API_URL, SAMEDAY_PICKUP_POINT_ID, SAMEDAY_CONTACT_PERSON_ID, SAMEDAY_SERVICE_COURIER_ID,
// SAMEDAY_SERVICE_LOCKER_ID — otherwise the account's default pickup point and the services with codes "24"
// (next day) and "LN" (locker next day) are used. This adapter follows Sameday's published API; check it on the
// demo environment with the account's credentials before switching production orders to it.

const baseUrl = () => (process.env.SAMEDAY_API_URL || "https://api.sameday.ro").replace(/\/$/, "");

export const samedayConfigured = () => Boolean(process.env.SAMEDAY_USERNAME && process.env.SAMEDAY_PASSWORD);

let session: { token: string; expiresAt: number } | null = null;

async function token(): Promise<string> {
  if (session && session.expiresAt > Date.now() + 60_000) return session.token;
  const response = await fetch(`${baseUrl()}/api/authenticate`, {
    method: "POST",
    headers: {
      "X-AUTH-USERNAME": process.env.SAMEDAY_USERNAME ?? "",
      "X-AUTH-PASSWORD": process.env.SAMEDAY_PASSWORD ?? "",
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "remember_me=1",
    signal: AbortSignal.timeout(10_000),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Sameday: autentificarea a eșuat (${response.status}).`);
  const body = (await response.json()) as { token: string; expire_at?: string };
  const expiresAt = body.expire_at ? Date.parse(body.expire_at.replace(" ", "T")) : NaN;
  session = { token: body.token, expiresAt: Number.isFinite(expiresAt) ? expiresAt : Date.now() + 6 * 3_600_000 };
  return body.token;
}

async function call(path: string, init: RequestInit = {}): Promise<Response> {
  const response = await fetch(`${baseUrl()}${path}`, {
    ...init,
    headers: { ...init.headers, "X-AUTH-TOKEN": await token() },
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  });
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 400);
    throw new Error(`Sameday ${init.method ?? "GET"} ${path} → ${response.status}: ${detail}`);
  }
  return response;
}

// ── Lockers (cached in memory: the network changes slowly and the full list is a few thousand entries) ──

interface SamedayLocker {
  lockerId: number | string;
  name: string;
  county: string;
  city: string;
  address: string;
  postalCode?: string;
}

const LOCKER_TTL_MS = 6 * 3_600_000;
let lockerCache: { at: number; lockers: Locker[] } | null = null;

async function allLockers(): Promise<Locker[]> {
  if (lockerCache && Date.now() - lockerCache.at < LOCKER_TTL_MS) return lockerCache.lockers;
  const lockers: Locker[] = [];
  for (let page = 1, pages = 1; page <= pages && page <= 30; page++) {
    const body = (await (await call(`/api/client/lockers?page=${page}&countPerPage=500`)).json()) as {
      data: SamedayLocker[];
      pages?: number;
    };
    pages = body.pages ?? 1;
    for (const locker of body.data) {
      lockers.push({
        id: String(locker.lockerId),
        name: locker.name,
        address: locker.address,
        city: locker.city,
        county: matchCounty(locker.county) || locker.county,
        postalCode: (locker.postalCode ?? "").replace(/\D/g, "").slice(0, 6),
      });
    }
  }
  lockerCache = { at: Date.now(), lockers };
  return lockers;
}

// ── Account defaults ────────────────────────────────────────────────────────────────────────────

async function pickupPoint(): Promise<{ pickupPoint: string; contactPerson: string }> {
  const [pickup, contact] = [process.env.SAMEDAY_PICKUP_POINT_ID, process.env.SAMEDAY_CONTACT_PERSON_ID];
  if (pickup && contact) return { pickupPoint: pickup, contactPerson: contact };
  const body = (await (await call("/api/client/pickup-points")).json()) as {
    data: Array<{
      id: number;
      defaultPickupPoint?: boolean;
      contactPersons?: Array<{ id: number; defaultContactPerson?: boolean }>;
    }>;
  };
  const point = body.data.find((candidate) => candidate.defaultPickupPoint) ?? body.data[0];
  const person = point?.contactPersons?.find((candidate) => candidate.defaultContactPerson) ?? point?.contactPersons?.[0];
  if (!point || !person) throw new Error("Sameday: contul nu are un punct de ridicare cu persoană de contact.");
  return { pickupPoint: pickup ?? String(point.id), contactPerson: contact ?? String(person.id) };
}

async function serviceId(locker: boolean): Promise<string> {
  const configured = locker ? process.env.SAMEDAY_SERVICE_LOCKER_ID : process.env.SAMEDAY_SERVICE_COURIER_ID;
  if (configured) return configured;
  const body = (await (await call("/api/client/services")).json()) as { data: Array<{ id: number; serviceCode?: string }> };
  const service = body.data.find((candidate) => candidate.serviceCode === (locker ? "LN" : "24"));
  if (!service)
    throw new Error(`Sameday: serviciul ${locker ? "LN (easybox)" : "24 (livrare la domiciliu)"} nu este activ pe cont.`);
  return String(service.id);
}

// ── Adapter ─────────────────────────────────────────────────────────────────────────────────────

export const sameday: CourierAdapter = {
  name: "sameday",
  courierName: "Sameday",

  async searchLockers({ county, query }) {
    const words = (query ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().split(/\s+/).filter(Boolean);
    const fold = (value: string) => value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    return (await allLockers()).filter((locker) => {
      if (county && locker.county !== county) return false;
      const haystack = fold(`${locker.name} ${locker.city} ${locker.address}`);
      return words.every((word) => haystack.includes(word));
    });
  },

  async getLocker(id) {
    return (await allLockers()).find((locker) => locker.id === id) ?? null;
  },

  async createAwb(request: ShipmentRequest): Promise<AwbResult> {
    const locker = Boolean(request.lockerId);
    const { pickupPoint: pickup, contactPerson } = await pickupPoint();
    const form = new URLSearchParams({
      pickupPoint: pickup,
      contactPerson,
      packageType: "0",
      packageNumber: "1",
      packageWeight: String(request.weightKg),
      service: await serviceId(locker),
      awbPayment: "1",
      cashOnDelivery: "0",
      insuredValue: request.declaredValueRon.toFixed(2),
      thirdPartyPickup: "0",
      "awbRecipient[name]": request.recipientName,
      "awbRecipient[phoneNumber]": request.phone,
      "awbRecipient[personType]": "0",
      "awbRecipient[email]": request.email,
      "awbRecipient[cityString]": request.city,
      "awbRecipient[countyString]": request.county,
      "awbRecipient[address]": request.address,
      "awbRecipient[postalCode]": request.postalCode,
      "parcels[0][weight]": String(request.weightKg),
      observation: request.contents,
      clientInternalReference: request.orderNumber,
      ...(locker && { lockerLastMile: String(request.lockerId) }),
    });
    const response = await call("/api/awb", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form,
    });
    const body = (await response.json()) as { awbNumber?: string };
    if (!body.awbNumber) throw new Error("Sameday nu a întors un număr de AWB.");
    return { awbNumber: body.awbNumber, courierName: "Sameday" };
  },

  async getLabel(awbNumber) {
    const response = await call(`/api/awb/download/${encodeURIComponent(awbNumber)}/A6`);
    return new Uint8Array(await response.arrayBuffer());
  },

  async cancelAwb(awbNumber) {
    await call(`/api/awb/${encodeURIComponent(awbNumber)}`, { method: "DELETE" });
  },
};
