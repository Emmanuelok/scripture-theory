import { nations } from "@/data/nations";

/* GET /api/flag/gh — a country's flag (public domain drawings), fetched by our
   server and passed on, so a reader's browser never calls another company to
   show one. Only countries on our own list are looked up. */

const KNOWN = new Set(nations.map((n) => n.iso.toLowerCase()));
const MONTH = 2_592_000;
const SOURCES = [(iso: string) => `https://flagcdn.com/${iso}.svg`, (iso: string) => `https://cdn.jsdelivr.net/npm/flag-icons@7.2.3/flags/4x3/${iso}.svg`];

export async function GET(_: Request, { params }: { params: Promise<{ iso: string }> }) {
  const iso = (await params).iso.toLowerCase();
  if (!KNOWN.has(iso)) return new Response("Unknown country", { status: 404 });
  for (const from of SOURCES) {
    try {
      const res = await fetch(from(iso), { next: { revalidate: MONTH }, signal: AbortSignal.timeout(6000) });
      const svg = res.ok ? await res.text() : "";
      // a drawing and nothing that runs
      if (/^\s*(<\?xml[^>]*>\s*)?<svg[\s>]/i.test(svg) && !/<script|\son\w+=|<foreignObject/i.test(svg) && svg.length < 400_000)
        return new Response(svg, { headers: { "Content-Type": "image/svg+xml", "Cache-Control": `public, max-age=${MONTH}, stale-while-revalidate=${MONTH}`, "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'", "X-Content-Type-Options": "nosniff" } });
    } catch {}
  }
  return new Response("Not available just now", { status: 502, headers: { "Cache-Control": "no-store" } });
}
