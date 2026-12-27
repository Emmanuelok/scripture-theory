import Link from "next/link";
import { KeptBooks } from "@/components/bible/KeepOffline";
import OfflineRetry from "@/components/info/OfflineRetry";
import { Glyph, type GlyphId } from "@/components/ui/Glyph";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "Offline — Scripture Theory",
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
    <div className="mx-auto max-w-2xl px-5 pb-24 pt-14 md:pt-20">
      <header className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-flame-50 text-flame-700">
          <Glyph id="wave" size={26} />
        </span>
        <p className="eyebrow mt-6">No signal</p>
        <h1 className="display mt-3 text-4xl text-ink-900 md:text-5xl">He is with you even here.</h1>
        <p className="mx-auto mt-5 max-w-xl leading-relaxed text-ink-700">
          The page you wanted isn't cached on this device yet, but you can still open the pages
          below.
        </p>
        <div className="mt-7">
          <OfflineRetry />
        </div>
      </header>

      <KeptBooks emptyHint className="mt-10" />

      <section aria-labelledby="still-works" className="mt-10">
        <h2 id="still-works" className="eyebrow">
          Still works without signal
        </h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {STILL_WORKS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="card card-hover flex h-full items-center gap-4 p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame-500"
              >
                <span
                  aria-hidden
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-flame-50 text-flame-700"
                >
                  <Glyph id={item.glyph} size={20} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-flame-700">
                    {item.eyebrow}
                  </span>
                  <span className="mt-1 block font-serif text-lg leading-snug text-ink-900">
                    {item.title}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <figure className="mt-14 border-l-2 border-flame-500/60 pl-5">
        <blockquote className="font-serif text-lg italic leading-relaxed text-ink-700">
          "{bible("Psalm 139:7-10 | Where can … Your presence || If I rise … me fast")}"
        </blockquote>
        <figcaption className="mt-3 text-xs text-ink-500">Psalm 139:7, 9–10</figcaption>
      </figure>
    </div>
  );
}
