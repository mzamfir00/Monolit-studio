import { lookupCompany } from "@/lib/server/anaf";
import { clientAddress } from "@/lib/server/request-origin";

// Checkout's "Verifică CUI": public company data from ANAF, throttled per visitor so the route cannot be used
// to hammer ANAF (which itself allows about one request per second).

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_LOOKUPS = 20;
const hits = new Map<string, { count: number; since: number }>();

export async function GET(request: Request) {
  const client = await clientAddress();
  const entry = hits.get(client);
  if (entry && Date.now() - entry.since < WINDOW_MS && entry.count >= MAX_LOOKUPS) {
    return Response.json({ error: "Prea multe verificări. Încearcă din nou în câteva minute." }, { status: 429 });
  }
  if (!entry || Date.now() - entry.since > WINDOW_MS) hits.set(client, { count: 1, since: Date.now() });
  else entry.count += 1;

  const cui = new URL(request.url).searchParams.get("cui") ?? "";
  const result = await lookupCompany(cui.slice(0, 20));
  return Response.json(result, { status: "error" in result ? 422 : 200, headers: { "Cache-Control": "no-store" } });
}
