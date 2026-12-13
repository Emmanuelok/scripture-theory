import { NextResponse } from "next/server";
import { publicHealth } from "@/lib/server/data/health";

export const runtime = "nodejs";
export const dynamic = "force-dynamic"; // never cache a health probe

/**
 * Health probe for Railway's deploy healthcheck and for uptime monitors.
 *
 * Apart from `uptimeSec`, every field is yes or no (`status` is "healthy"
 * or "degraded"). No setting's value is ever returned, so this is safe to
 * expose publicly.
 *
 * The response is 200 whenever the web server is up, even if the database
 * is down: the reading, audio and on-device features keep working without
 * it. `status` turns "degraded" when DATABASE_URL is set but the database
 * isn't answering or has migrations still to run, so point monitors at
 * `status` or `database.reachable`.
 */
export async function GET() {
  let health;
  try {
    health = await publicHealth();
  } catch {
    // publicHealth reports problems rather than throwing; this is a last guard.
    health = null;
  }

  return NextResponse.json(
    {
      ok: true,
      status: health?.status ?? "degraded",
      uptimeSec: Math.round(process.uptime()),
      database: health?.database ?? { configured: false, reachable: false, migrated: false },
      config: health?.config ?? {
        signIn: false,
        email: false,
        google: false,
        inviteOnly: false,
        esv: false,
        siteUrl: false,
      },
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
