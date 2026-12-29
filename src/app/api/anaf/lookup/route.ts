import { lookupCompany } from "@/lib/server/anaf";
import { clientAddress } from "@/lib/server/request-origin";
import { createThrottle } from "@/lib/server/throttle";

// Checkout's "Verifică CUI": public company data from ANAF, throttled per visitor so the route cannot be used
// to hammer ANAF (which itself allows about one request per second).

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowLookup = createThrottle(20, 10 * 60 * 1000);

export async function GET(request: Request) {
  if (!allowLookup(await clientAddress())) {
    return Response.json({ error: "Prea multe verificări. Încearcă din nou în câteva minute." }, { status: 429 });
  }

  const cui = new URL(request.url).searchParams.get("cui") ?? "";
  const result = await lookupCompany(cui.slice(0, 20));
  return Response.json(result, { status: "error" in result ? 422 : 200, headers: { "Cache-Control": "no-store" } });
}
