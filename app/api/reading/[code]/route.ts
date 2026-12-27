import { NextResponse } from "next/server";
import { takeByAddress } from "@/lib/server/limits";
import { endReading, moveReading, seeReading } from "@/lib/server/shared-reading";
import { readCode, readPlace } from "@/lib/shared-reading";

const no = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status, headers: { "Cache-Control": "no-store" } });
type Ctx = { params: Promise<{ code: string }> };

/** Where the reading is now. Only wrong codes are counted: a whole church may share one address. */
export async function GET(req: Request, { params }: Ctx) {
  const code = readCode((await params).code);
  if (!code) return no("No reading has that code.", 404);
  try {
    const seen = await seeReading(code);
    if (seen) return NextResponse.json({ ok: true, ...seen }, { headers: { "Cache-Control": "no-store" } });
    const may = await takeByAddress(req.headers, "wrong-reading-code", 60, 600);
    return may.ok ? no("No reading has that code.", 404) : no("Too many tries. Wait a few minutes.", 429);
  } catch {
    return no("Shared readings can't be reached just now.", 503);
  }
}

/** The leader moves the reading: { key, place }. Or ends it: { key, end: true }. */
export async function POST(req: Request, { params }: Ctx) {
  const code = readCode((await params).code);
  const body = (await req.json().catch(() => null)) as { place?: unknown; key?: unknown; end?: unknown } | null;
  const key = typeof body?.key === "string" && /^[a-f0-9]{48}$/.test(body.key) ? body.key : null;
  if (!code || !key) return no("Only the one who began it can move it.", 403);
  try {
    if (body?.end === true) return NextResponse.json({ ok: await endReading(code, key) }, { headers: { "Cache-Control": "no-store" } });
    const place = readPlace(body?.place);
    if (!place) return no("That passage can't be read.", 400);
    const turn = await moveReading(code, key, place);
    return turn ? NextResponse.json({ ok: true, turn }, { headers: { "Cache-Control": "no-store" } }) : no("This reading has ended.", 404);
  } catch {
    return no("Shared readings can't be reached just now.", 503);
  }
}
