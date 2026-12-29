import "server-only";
import { parseBlankSpec } from "@/lib/blank-spec";
import { parcelFor } from "@/lib/parcel";
import { db } from "@/lib/prisma";
import { isLivePayments } from "@/lib/server/payments";
import type { CourierAdapter } from "./adapter";
import { mockCourier } from "./mock";
import { sameday, samedayConfigured } from "./sameday";
import type { LockerSearch, LockerSearchResult, ShipmentRequest } from "./types";

// Courier entry point: Sameday when configured, the mock otherwise (or with COURIER_MOCK_MODE=true). Test orders
// paid through the payment simulation always use the mock, so they never create real shipments.

export const courierMockMode = () => process.env.COURIER_MOCK_MODE === "true" || !samedayConfigured();

/** Easybox delivery is offered only with real lockers, or while no real payment can be taken. */
export const lockersAvailable = () => !courierMockMode() || !isLivePayments();

/** The courier serving the storefront (locker list and new AWBs). */
export const courier = (): CourierAdapter => (courierMockMode() ? mockCourier : sameday);

const adapterFor = (order: { isSimulated: boolean; courierProvider?: string | null }) =>
  order.isSimulated || order.courierProvider === "mock" ? mockCourier : order.courierProvider === "sameday" ? sameday : courier();

/** Name of the courier integration that would issue this order's AWB (shown on the "Generează AWB" button). */
export const awbIntegrationName = (order: { isSimulated: boolean; courierProvider?: string | null }) =>
  adapterFor(order).courierName;

const MAX_RESULTS = 40;

export async function searchLockers(search: LockerSearch): Promise<LockerSearchResult> {
  const adapter = courier();
  const lockers = await adapter.searchLockers(search);
  return { lockers: lockers.slice(0, MAX_RESULTS), mock: adapter.name === "mock" };
}

export const findLocker = async (id: string) => (lockersAvailable() ? courier().getLocker(id) : null);

const shipmentSelect = {
  id: true,
  number: true,
  status: true,
  isSimulated: true,
  email: true,
  phone: true,
  shippingName: true,
  shippingAddress: true,
  shippingCity: true,
  shippingCounty: true,
  shippingPostalCode: true,
  shippingMethod: true,
  lockerId: true,
  lockerName: true,
  subtotalBani: true,
  awbNumber: true,
  courierProvider: true,
  items: { select: { quantity: true, blankSpec: true } },
} as const;

type ShipmentOrder = NonNullable<Awaited<ReturnType<typeof loadOrder>>>;
const loadOrder = (orderId: string) => db().order.findUnique({ where: { id: orderId }, select: shipmentSelect });

/** The AWB payload, mapped from the order: recipient, door or easybox, phone, parcel, declared value. */
export function shipmentRequest(order: ShipmentOrder): ShipmentRequest {
  const parcel = parcelFor(
    order.items.map(({ quantity, blankSpec }) => {
      const spec = parseBlankSpec(blankSpec);
      return { quantity, isWork: Boolean(spec?.artwork), weightGrams: spec?.weightGrams ?? 0 };
    }),
  );
  const locker = order.shippingMethod === "LOCKER_EASYBOX";
  return {
    orderNumber: order.number,
    recipientName: order.shippingName,
    phone: order.phone,
    email: order.email,
    address: order.shippingAddress,
    city: order.shippingCity,
    county: order.shippingCounty,
    postalCode: order.shippingPostalCode,
    lockerId: locker ? order.lockerId : null,
    lockerName: locker ? order.lockerName : null,
    ...parcel,
    declaredValueRon: order.subtotalBani / 100,
  };
}

export class CourierError extends Error {}

/** Creates the AWB for an order in packaging and stores it; the order ships when the owner confirms the hand-over. */
export async function generateAwb(orderId: string) {
  const order = await loadOrder(orderId);
  if (!order) throw new CourierError("Comanda nu există.");
  if (order.status !== "PACKAGING") throw new CourierError("AWB-ul se generează când comanda este în ambalare.");
  if (order.awbNumber) throw new CourierError("Comanda are deja un AWB.");
  if (order.shippingMethod === "LOCKER_EASYBOX" && !order.lockerId) throw new CourierError("Comanda nu are un easybox ales.");
  const adapter = adapterFor(order);
  if (adapter.name === "mock" && !order.isSimulated && isLivePayments()) {
    throw new CourierError("Sameday nu este configurat (SAMEDAY_*). Introdu manual AWB-ul de la curier.");
  }
  const awb = await adapter.createAwb(shipmentRequest(order));
  const { count } = await db().order.updateMany({
    where: { id: orderId, status: "PACKAGING", awbNumber: null },
    data: { awbNumber: awb.awbNumber, courierName: awb.courierName, courierProvider: adapter.name },
  });
  if (count === 0) {
    await adapter.cancelAwb(awb.awbNumber).catch(() => undefined);
    throw new CourierError("Comanda s-a modificat între timp. Reîncarcă pagina.");
  }
  return awb;
}

/** Drops an AWB that has not shipped yet (cancelled at the courier when it came from an integration). */
export async function cancelAwb(orderId: string) {
  const order = await loadOrder(orderId);
  if (!order?.awbNumber || order.status !== "PACKAGING") throw new CourierError("Doar AWB-urile neexpediate pot fi anulate.");
  if (order.courierProvider) await adapterFor(order).cancelAwb(order.awbNumber);
  await db().order.update({ where: { id: orderId }, data: { awbNumber: null, courierName: null, courierProvider: null } });
}

/** Label PDF of an integration AWB; null for AWBs typed in by hand. */
export async function awbLabel(orderId: string) {
  const order = await loadOrder(orderId);
  if (!order?.awbNumber || !order.courierProvider) return null;
  return {
    number: order.number,
    awb: order.awbNumber,
    bytes: await adapterFor(order).getLabel(order.awbNumber, shipmentRequest(order)),
  };
}
