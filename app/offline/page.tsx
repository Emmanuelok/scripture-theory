import Link from "next/link";
import { KeptBooks } from "@/components/bible/KeepOffline";
import { PageHero } from "@/components/ui/Tile";
import OfflineRetry from "@/components/info/OfflineRetry";
import type { GlyphId } from "@/components/ui/Glyph";
import { LinkCard } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { nested, quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Offline — ScriptureID",
  description:
    "You're offline. You can still open a chapter you've already read or your Secret Place, or wait for a signal.",
};

const STILL_WORKS: { href: string; eyebrow: string; title: string; glyph: GlyphId }[] = [
  { href: "/bible", eyebrow: "The Word", title: "Bible chapters you've read", glyph: "open-book" },
  {
    href: "/secret-place",
    eyebrow: "Matthew 6:6",
    title: "Your Secret Place, kept on this device",
    glyph: "door",
  },
  { href: "/hours", eyebrow: "Psalm 119:164", title: "The Daily Office", glyph: "hours" },
  { href: "/me", eyebrow: "My walk", title: "Your data, on this device", glyph: "user" },
];

// Shown by the service worker when a page isn't cached, so it leans on plain markup and the
// shared stylesheet only — no figures, no data fetching.
export default function OfflinePage() {
  return (
    <div className="page mx-auto max-w-4xl px-5">
      <PageHero
        eyebrow="No signal"
        title="He is with you even here."
        intro="The page you wanted isn't kept on this device yet, but you can still open the pages below."
        actions={<OfflineRetry />}
      />

      <KeptBooks emptyHint className="mt-10" />

      <section aria-labelledby="still-works" className="mt-10">
        <h2 id="still-works" className="eyebrow">
          Still works without signal
        </h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {STILL_WORKS.map((item) => (
            <li key={item.href}>
<LinkCard href={item.href} glyph={item.glyph} title={item.title} desc={item.eyebrow} />
            </li>
          ))}
        </ul>
      </section>

      <figure className="mt-14 border-l-2 border-flame-500/60 pl-5">
        <blockquote className="font-serif text-lg italic leading-relaxed text-ink-700">
          &ldquo;{nested(bible("Psalm 139:7-10 | Where can … Your presence || If I rise … me fast"))}&rdquo;
        </blockquote>
        <figcaption className="mt-3 text-xs text-ink-500">Psalm 139:7, 9–10</figcaption>
      </figure>
    </div>
  );
}
