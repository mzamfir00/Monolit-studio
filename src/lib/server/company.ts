import "server-only";
import { TRADING_NAME } from "@/lib/brand";

// The seller's legal identity, required on the site (Legea 365/2002), on invoices and in the legal pages. It is
// read from the environment so it is never guessed in code; anything not configured shows a visible
// "de completat" marker instead of an invented value.

const missing = (variable: string) => `‹de completat: ${variable}›`;
const env = (variable: string) => process.env[variable]?.trim() || null;

export interface Company {
  /** Trading name shown to customers and used as the brand in structured data. */
  brand: string;
  legalName: string;
  cui: string;
  regCom: string;
  address: string;
  city: string;
  county: string;
  email: string;
  phone: string;
  /** Optional; only used in structured data. */
  postalCode: string | null;
  /** Whether every legal field is configured. */
  complete: boolean;
  /** Atelier coordinates for LocalBusiness structured data, when configured. */
  geo: { latitude: number; longitude: number } | null;
}

export function company(): Company {
  const fields = {
    legalName: env("COMPANY_LEGAL_NAME"),
    cui: env("COMPANY_CUI"),
    regCom: env("COMPANY_REG_COM"),
    address: env("COMPANY_ADDRESS"),
    city: env("COMPANY_CITY"),
    county: env("COMPANY_COUNTY"),
    email: env("COMPANY_EMAIL"),
    phone: env("COMPANY_PHONE"),
  };
  const latitude = Number(env("COMPANY_LATITUDE"));
  const longitude = Number(env("COMPANY_LONGITUDE"));
  return {
    brand: env("BRAND_NAME") ?? TRADING_NAME,
    legalName: fields.legalName ?? missing("COMPANY_LEGAL_NAME"),
    cui: fields.cui ?? missing("COMPANY_CUI"),
    regCom: fields.regCom ?? missing("COMPANY_REG_COM"),
    address: fields.address ?? missing("COMPANY_ADDRESS"),
    city: fields.city ?? missing("COMPANY_CITY"),
    county: fields.county ?? missing("COMPANY_COUNTY"),
    email: fields.email ?? missing("COMPANY_EMAIL"),
    phone: fields.phone ?? missing("COMPANY_PHONE"),
    postalCode: env("COMPANY_POSTAL_CODE"),
    complete: Object.values(fields).every(Boolean),
    geo: Number.isFinite(latitude) && Number.isFinite(longitude) && env("COMPANY_LATITUDE") ? { latitude, longitude } : null,
  };
}
