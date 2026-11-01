// Courier integration contract. Lockers are shared with the browser (checkout picker), so this file stays pure.

export interface Locker {
  id: string;
  name: string;
  address: string;
  city: string;
  /** One of COUNTIES when it could be matched, otherwise the courier's own spelling. */
  county: string;
  postalCode: string;
}

export interface LockerSearch {
  county?: string;
  /** Free text matched against city, name and address. */
  query?: string;
}

export interface LockerSearchResult {
  lockers: Locker[];
  /** True when the list comes from the test adapter, not from Sameday. */
  mock: boolean;
}

/** What the AWB is created from: the order's delivery data plus the fixed parcel parameters. */
export interface ShipmentRequest {
  orderNumber: string;
  recipientName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  county: string;
  postalCode: string;
  /** Sameday easybox id for locker delivery, null for delivery to the door. */
  lockerId: string | null;
  lockerName: string | null;
  weightKg: number;
  contents: string;
  /** Value of the goods in RON (insured / declared value). */
  declaredValueRon: number;
}

export interface AwbResult {
  awbNumber: string;
  courierName: string;
}
