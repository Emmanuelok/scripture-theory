import { figureGlass } from "@/lib/figure-glass";
import { person } from "@/lib/server/bible/people";

/** GET /glass/who/ruth.svg, or ruth.a.svg for the one that lights up as it arrives. */
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const m = /^([a-z0-9-]{1,120}?)(\.a)?\.svg$/.exec((await params).file);
  const p = m && (await person(m[1]));
  if (!p) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  return new Response(figureGlass({ slug: p.s, female: p.g === "f", role: p.r }, Boolean(m[2])), {
    headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "public, max-age=604800, stale-while-revalidate=2592000", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'" },
  });
}
