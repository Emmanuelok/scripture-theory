import { PageHero } from "@/components/ui/Tile";
import { Pane } from "@/components/ui/Glass";
import { REGION_WINDOW, pictureFor } from "@/lib/pictures";
import Link from "next/link";
import ScriptureRef from "@/components/ScriptureRef";
import BibleLandsMap from "@/components/BibleLandsMapLazy";
import { atlasRegions } from "@/data/atlas";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Bible atlas — ScriptureID",
  description:
    "An interactive map of the Bible lands that plots the places named in Scripture, from Eden and Ur to Patmos and Rome, on their actual geography. You can filter by era, and each place links to the verse that names it.",
};

export default function AtlasPage() {
  return (
    <section className="page mx-auto max-w-5xl px-5">
      <PageHero
        eyebrow="Bible Atlas"
        title={<>The Bible&apos;s story happened in real places.</>}
        intro="Real cities, real roads. Tap a place to see what happened there and the verse that names it."
      />

      <div className="mt-8 rounded-3xl border border-flame-300 bg-flame-50 p-6">
        <p className="font-serif text-lg text-ink-900 leading-snug italic">
          &ldquo;{bible("John 1:14 | The Word … His glory")}.&rdquo;
        </p>
        <p className="mt-1 text-sm text-ink-500">— John 1:14</p>
      </div>

      {/* THE MAP */}
      <div className="mt-10">
        <BibleLandsMap />
      </div>

      {/* Per-era jump nav */}
      <nav className="mt-10 rounded-3xl border border-ink-200 bg-card-subtle p-5">
        <div className="text-[13px] text-flame-700 mb-2">Eight movements</div>
        <ul className="flex flex-wrap gap-2 text-sm">
          {atlasRegions.map((r) => (
            <li key={r.id}>
              <a
                href={`#${r.id}`}
                className="border border-ink-300 bg-card px-3.5 py-1 text-ink-700 hover:border-flame-500 hover:text-flame-700 inline-flex items-center gap-1.5"
              >
                <span aria-hidden className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: r.color }} />
                {r.title.split("—")[0].trim().split("·")[0].trim()}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-10 space-y-10">
        {atlasRegions.map((r) => (
          <article key={r.id} id={r.id} className="scroll-mt-24 border border-ink-200 bg-card">
            <div className="nave grid sm:grid-cols-[13rem_minmax(0,1fr)] md:grid-cols-[17rem_minmax(0,1fr)]" data-theme="dark">
              <Pane name={REGION_WINDOW[r.id] ?? pictureFor(r)} className="aspect-[4/3] sm:aspect-auto sm:h-full sm:min-h-[15rem]" />
              <div className="self-center p-6 md:p-9">
                <div className="flex items-baseline gap-2.5 text-base font-medium text-[rgb(var(--gold))]">
                  <span aria-hidden className="inline-block h-3 w-3 shrink-0" style={{ backgroundColor: r.color }} />
                  {r.era}
                </div>
                <h2 className="mt-1.5 font-display text-3xl leading-tight text-ink-900 md:text-[2.75rem]">{r.title}</h2>
                <p className="mt-3 text-[1.0625rem] leading-relaxed text-ink-700">{r.blurb}</p>
              </div>
            </div>
            <ul className="grid md:grid-cols-2">
              {r.places.map((p) => (
                <li
                  key={p.name}
                  className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-ink-200 p-4 md:p-5 md:odd:border-r"
                >
                  <span className="w-full font-display text-xl text-ink-900">
                    {p.name}
                    {p.approx && <span className="ml-1 text-[13px] text-ink-400">approx</span>}
                  </span>
                  <span className="text-ink-700 flex-1 min-w-[12rem]">{p.what}</span>
                  {p.ref && (
                    <ScriptureRef
                      reference={p.ref}
                      underline={false}
                      className="text-[13px] text-flame-700 hover:underline shrink-0"
                    />
                  )}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <div className="mt-14 rounded-3xl border border-ink-200 bg-card-subtle p-6 text-sm text-ink-600 leading-relaxed">
        <strong className="text-ink-900">For further study:</strong> the map above is meant to give you a feel for the
        geography rather than replace a full study atlas. For interactive pan-and-zoom maps of every named place, we
        recommend{" "}
        <a
          href="https://www.openbible.info/geo/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-flame-700 hover:underline"
        >
          OpenBible.info Geocoded Places
        </a>{" "}
        and the historic maps of Smith's Bible Atlas (1858) preserved at{" "}
        <a
          href="https://www.ccel.org/bible/atlas/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-flame-700 hover:underline"
        >
          CCEL
        </a>
        . Both are free and trustworthy.
      </div>

      <div className="mt-10 text-center">
        <Link href="/resources" className="text-sm text-flame-700 hover:underline">
          ← Back to Resources
        </Link>
      </div>
    </section>
  );
}
