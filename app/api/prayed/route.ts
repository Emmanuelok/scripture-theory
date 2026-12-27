import { NextResponse } from "next/server";
import { DbNotConfiguredError } from "@/lib/server/db";
import { join, joinedIn, PRAYER } from "@/lib/server/joined";
import { takeByAddress } from "@/lib/server/limits";

const fresh = { "Cache-Control": "no-store" };

/** GET /api/prayed?what=n:GH — how many joined in that prayer today. */
export async function GET(req: Request) {
  return NextResponse.json(await joinedIn(new URL(req.url).searchParams.getAll("what")), { headers: fresh });
}

/** POST /api/prayed { what } — one more has joined. Only the number is kept. */
export async function POST(req: Request) {
  const what = ((await req.json().catch(() => null)) as { what?: unknown } | null)?.what;
  if (typeof what !== "string" || !PRAYER.test(what)) return NextResponse.json({ ok: false }, { status: 400, headers: fresh });
  try {
    // One address may stand for a whole church on one connection, so the limit is wide. It does not say which prayer.
    const may = await takeByAddress(req.headers, "prayed", 300, 3600);
    if (!may.ok) return NextResponse.json({ ok: true, n: (await joinedIn([what]))[what] ?? 0 }, { headers: fresh });
    return NextResponse.json({ ok: true, n: await join(what) }, { headers: fresh });
  } catch (e) {
    if (!(e instanceof DbNotConfiguredError)) console.error("[prayed]", (e as Error).message);
    return NextResponse.json({ ok: false }, { status: 503, headers: fresh });
  }
}
