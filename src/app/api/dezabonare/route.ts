import { recordOptOut, verifyOptOut } from "@/lib/server/notifications";

// Opt-out from review requests: the link in the e-mail (GET) and the one-click List-Unsubscribe header (POST).
// The address is signed, so nobody can unsubscribe someone else.

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const page = (title: string, body: string, status = 200) =>
  new Response(
    `<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title></head><body style="font-family:Georgia,serif;background:#F7F5F0;color:#181818;display:grid;place-items:center;min-height:100vh;margin:0;padding:16px"><main style="max-width:28rem"><h1 style="font-weight:500">${title}</h1><p style="font-family:Arial,sans-serif;line-height:1.6;color:#5D5A55">${body}</p><p><a href="/" style="color:#1E352F">Înapoi în atelier</a></p></main></body></html>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );

async function handle(request: Request) {
  const url = new URL(request.url);
  const email = url.searchParams.get("e") ?? "";
  const signature = url.searchParams.get("t") ?? "";
  if (!email || !signature || !verifyOptOut(email, signature)) {
    return page(
      "Link invalid",
      "Linkul de dezabonare nu este valid. Răspunde la e-mailul primit și te scoatem noi din listă.",
      400,
    );
  }
  await recordOptOut(email);
  return page(
    "Gata, nu te mai întrebăm",
    "Nu vei mai primi cereri de recenzie. E-mailurile despre comenzile tale (confirmare, expediere) vor sosi în continuare.",
  );
}

export const GET = handle;
export const POST = handle;
