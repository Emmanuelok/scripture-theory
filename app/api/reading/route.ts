import { NextResponse } from "next/server";
import { DbNotConfiguredError } from "@/lib/server/db";
import { takeByAddress, waitText } from "@/lib/server/limits";
import { openReading } from "@/lib/server/shared-reading";
import { readPlace } from "@/lib/shared-reading";

const no = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status, headers: { "Cache-Control": "no-store" } });

/** POST /api/reading { place, key } → { code }. Begins a shared reading. The key stays on the leader's device. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { place?: unknown; key?: unknown } | null;
  const place = readPlace(body?.place);
  const key = typeof body?.key === "string" && /^[a-f0-9]{48}$/.test(body.key) ? body.key : null;
  if (!place || !key) return no("That passage can't be read.", 400);
  const may = await takeByAddress(req.headers, "open-reading", 30, 3600);
  if (!may.ok) return no(`Many readings were begun from here. Try again in ${waitText(may.retryAfterSec)}.`, 429);
  try {
    const code = await openReading(key, place);
    return code ? NextResponse.json({ ok: true, code }, { headers: { "Cache-Control": "no-store" } }) : no("Try once more.", 503);
  } catch (e) {
    if (!(e instanceof DbNotConfiguredError)) console.error("[reading]", (e as Error).message);
    return no("Shared readings can't be begun just now.", 503);
  }
}
