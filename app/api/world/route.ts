import { NextResponse } from "next/server";
import { joinedIn } from "@/lib/server/joined";
import { worldNow } from "@/lib/server/world-now";

export const dynamic = "force-dynamic";

/** GET /api/world — the situations the Church can pray for now, and how many joined in each today. */
export async function GET() {
  const w = await worldNow(), joined = await joinedIn(w.situations.map((s) => `s:${s.id}`));
  return NextResponse.json({ ...w, joined }, { headers: { "Cache-Control": "public, max-age=60, s-maxage=120, stale-while-revalidate=600" } });
}
