import "server-only";
import { foldText as fold, isValidCui, matchCounty } from "@/lib/checkout";

// Company details from ANAF's public taxpayer register ("Serviciu web pentru verificarea contribuabililor",
// PlatitorTvaRest). No key is needed; ANAF allows about one request per second. ANAF_MOCK_MODE=true returns a
// clearly labelled test company instead, for staging without network access to ANAF.

const DEFAULT_URL = "https://webservicesp.anaf.ro/api/PlatitorTvaRest/v9/tva";

export interface CompanyLookup {
  cui: string;
  name: string;
  regCom: string;
  address: string;
  city: string;
  /** One of COUNTIES, or "" when ANAF's county could not be matched. */
  county: string;
  postalCode: string;
  vatPayer: boolean;
  /** False when ANAF reports the company as deregistered or inactive. */
  active: boolean;
  mock?: boolean;
}

export type LookupResult = { company: CompanyLookup } | { error: string };

/** ANAF still returns cedilla letters (ş ţ); Romanian uses comma-below (ș ț). */
const commaBelow = (value: string) =>
  value.replace(/ş/g, "ș").replace(/Ş/g, "Ș").replace(/ţ/g, "ț").replace(/Ţ/g, "Ț").replace(/\s+/g, " ").trim();

const titleCase = (value: string) =>
  value.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_, separator: string, letter: string) => separator + letter.toUpperCase());

function cleanCity(raw: string, county: string): string {
  if (fold(county).includes("BUCURESTI")) return "București";
  const withoutPrefix = commaBelow(raw).replace(/^(mun\.?|municipiul|or[sș]\.?|ora[sș]ul|com\.?|comuna|sat)\s+/i, "");
  return titleCase(withoutPrefix);
}

interface AnafRecord {
  date_generale?: {
    cui?: number;
    denumire?: string;
    adresa?: string;
    nrRegCom?: string;
    codPostal?: string;
    stare_inregistrare?: string;
  };
  inregistrare_scop_Tva?: { scpTVA?: boolean };
  stare_inactiv?: { statusInactivi?: boolean };
  adresa_sediu_social?: {
    sdenumire_Strada?: string;
    snumar_Strada?: string;
    sdenumire_Localitate?: string;
    sdenumire_Judet?: string;
    scod_Postal?: string;
    sdetalii_Adresa?: string;
  };
}

function fromAnaf(record: AnafRecord, cui: string): CompanyLookup {
  const general = record.date_generale ?? {};
  const seat = record.adresa_sediu_social ?? {};
  const county = matchCounty(seat.sdenumire_Judet ?? "");
  const street = [seat.sdenumire_Strada, seat.snumar_Strada && `nr. ${seat.snumar_Strada}`, seat.sdetalii_Adresa]
    .filter(Boolean)
    .map((part) => commaBelow(String(part)))
    .join(", ");
  const status = fold(general.stare_inregistrare ?? "");
  return {
    cui,
    name: commaBelow(general.denumire ?? ""),
    regCom: (general.nrRegCom ?? "").replace(/\s+/g, "").toUpperCase(),
    address: street || commaBelow(general.adresa ?? ""),
    city: cleanCity(seat.sdenumire_Localitate ?? "", county),
    county,
    postalCode: (seat.scod_Postal || general.codPostal || "").replace(/\D/g, "").slice(0, 6),
    vatPayer: Boolean(record.inregistrare_scop_Tva?.scpTVA),
    active: !status.includes("RADIER") && !record.stare_inactiv?.statusInactivi,
  };
}

function mockCompany(cui: string): CompanyLookup {
  return {
    cui,
    name: "FIRMĂ DE TEST SRL (date de test ANAF)",
    regCom: "J40/1234/2020",
    address: "Str. Exemplului, nr. 1",
    city: "București",
    county: "București",
    postalCode: "010101",
    vatPayer: true,
    active: true,
    mock: true,
  };
}

export async function lookupCompany(input: string): Promise<LookupResult> {
  const cui = input.replace(/^RO/i, "").replace(/\s+/g, "");
  if (!isValidCui(cui)) return { error: "CUI-ul nu este valid — verifică cifrele." };
  if (process.env.ANAF_MOCK_MODE === "true") return { company: mockCompany(cui) };

  try {
    const response = await fetch(process.env.ANAF_API_URL || DEFAULT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify([{ cui: Number(cui), data: new Date().toISOString().slice(0, 10) }]),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (!response.ok) throw new Error(`ANAF ${response.status}`);
    const body = (await response.json()) as { found?: AnafRecord[] };
    const record = body.found?.[0];
    if (!record?.date_generale?.denumire) return { error: "ANAF nu are o firmă înregistrată cu acest CUI." };
    return { company: fromAnaf(record, cui) };
  } catch (error) {
    console.error("ANAF lookup failed", error);
    return { error: "Serviciul ANAF nu răspunde acum. Completează datele firmei manual." };
  }
}
