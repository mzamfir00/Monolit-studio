import type { AwbResult, Locker, LockerSearch, ShipmentRequest } from "./types";

export interface CourierAdapter {
  name: "sameday" | "mock";
  /** Stored on the order as courierName. */
  courierName: string;
  searchLockers(search: LockerSearch): Promise<Locker[]>;
  getLocker(id: string): Promise<Locker | null>;
  createAwb(request: ShipmentRequest): Promise<AwbResult>;
  /** Thermal label PDF (100 × 150 mm). */
  getLabel(awbNumber: string, request: ShipmentRequest): Promise<Uint8Array>;
  cancelAwb(awbNumber: string): Promise<void>;
}
