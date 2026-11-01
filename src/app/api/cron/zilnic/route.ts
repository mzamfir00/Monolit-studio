import { dailySweep } from "@/lib/server/fulfilment";

// Daily job (vercel.json → crons): review requests that are due, plus post-payment work that never ran.
// Vercel sends "Authorization: Bearer $CRON_SECRET"; without CRON_SECRET the route only runs in development.

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const authorized = secret ? request.headers.get("authorization") === `Bearer ${secret}` : process.env.NODE_ENV !== "production";
  if (!authorized) return new Response("Unauthorized", { status: 401 });
  return Response.json(await dailySweep());
}
