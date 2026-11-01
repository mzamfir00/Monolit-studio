// Plain data the e-mail templates render. Built from an order by src/lib/server/notifications.ts, so the
// templates stay pure (no database, no server-only imports) and can be previewed from the admin.

export interface EmailBrand {
  brand: string;
  legalName: string;
  cui: string;
  regCom: string;
  address: string;
  email: string;
  phone: string;
  siteUrl: string;
}

export interface EmailPiece {
  name: string;
  variant: string;
  quantity: number;
  totalBani: number;
  atelier: string;
  /** Engraving specification, e.g. ["Față", "MAX / 0722 000 000"]. */
  details: Array<[string, string]>;
  /** Chosen vector symbol with a PNG preview (/api/simbol/[key]); e-mail clients do not render inline SVG. */
  symbol: { name: string; imageUrl: string } | null;
  productUrl: string | null;
}

export interface EmailOrder {
  number: string;
  firstName: string;
  placedAt: string;
  trackingUrl: string;
  invoiceUrl: string | null;
  invoiceLabel: string | null;
  pieces: EmailPiece[];
  addons: Array<{ name: string; quantity: number; totalBani: number }>;
  subtotalBani: number;
  shippingBani: number;
  totalBani: number;
  delivery: { method: string; recipient: string; lines: string[]; isLocker: boolean };
}

export interface EmailProduction {
  machines: Array<{ machine: string; role: string; method: string; methodNote: string; pieces: string[] }>;
  stage: "ASSIGNED_TO_M20" | "ENGRAVING";
}

export interface EmailShipment {
  courier: string;
  awb: string;
  courierTrackingUrl: string | null;
  expectedDelivery: string;
}

export interface EmailReview {
  reviewUrl: string;
}
