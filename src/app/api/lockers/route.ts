import { COUNTIES } from "@/lib/checkout";
import { searchLockers } from "@/lib/courier";

// Checkout's easybox picker: lockers filtered by county and free text (city, street, locker name).

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const county = params.get("judet") ?? "";
  const query = (params.get("q") ?? "").slice(0, 80);
  if (county && !(COUNTIES as readonly string[]).includes(county)) {
    return Response.json({ error: "Județ necunoscut." }, { status: 400 });
  }
  if (!county && query.trim().length < 3) {
    return Response.json({ error: "Alege județul sau scrie cel puțin 3 litere din localitate." }, { status: 400 });
  }
  try {
    return Response.json(await searchLockers({ county: county || undefined, query }), {
      headers: { "Cache-Control": "private, max-age=300" },
    });
  } catch (error) {
    console.error("Locker search failed", error);
    return Response.json(
      { error: "Lista easybox nu poate fi încărcată acum. Alege livrarea prin curier sau reîncearcă." },
      { status: 502 },
    );
  }
}
