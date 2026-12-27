import Link from "next/link";
import { devotional } from "@/data/devotional";
import { getBook } from "@/data/bible/canon";
import { slugifyDevotional, todaysDevotional } from "@/lib/devotional-slug";
import { PageHero } from "@/components/ui/Tile";
import { Glyph } from "@/components/ui/Glyph";
import { Page, ScriptureBand, Section } from "@/components/ui/kit";
import { ScriptureQuote } from "@/components/practice/parts";
import DevotionalLibrary from "@/components/DevotionalLibrary";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "Devotional library — Scripture Theory",
  description: `A library of ${devotional.length} short, Christ-centered meditations. Read today's, browse the rest, or carry one with you through the week.`,
};

// Today's featured entry rotates by day-of-year — rebuild hourly so it tracks.
export const revalidate = 3600;

/* The library can be narrowed by where the anchor verse sits in the canon. */
const GROUPS = [
  { id: "law-history", label: "Law & History" },
  { id: "wisdom", label: "Psalms & Wisdom" },
  { id: "prophets", label: "Prophets" },
  { id: "gospels", label: "Gospels & Acts" },
  { id: "letters", label: "Letters & Revelation" },
];

function groupOf(bookId?: string): string {
  const order = bookId ? getBook(bookId)?.order : undefined;
  if (!order) return "other";
  if (order <= 17) return "law-history";
  if (order <= 22) return "wisdom";
  if (order <= 39) return "prophets";
  if (order <= 44) return "gospels";
  return "letters";
}

export default function DevotionalLibraryPage() {
  const today = todaysDevotional();
  const todaySlug = slugifyDevotional(today.entry.title);

  const items = devotional.map((d) => ({
    slug: slugifyDevotional(d.title),
    title: d.title,
    reference: d.reference,
    verseText: d.verseText,
    body: d.body,
    group: groupOf(d.bookId),
  }));
  const groups = GROUPS.filter((g) => items.some((d) => d.group === g.id));

  return (
    <Page>
      <PageHero
        eyebrow={`${devotional.length} meditations`}
        title="Short daily devotionals"
        titleAccent="that point to Christ"
        intro="Each five-minute meditation is anchored in a single verse and written by Scripture Theory editorial, so you won't find excerpts or machine-generated text here. Read today's in the box below, or browse the whole library."
        scripture={bible("Isaiah 40:8")}
        scriptureRef="Isaiah 40:8"
      />

      {/* Today's — a panel, not one big link, so the reference can be its own link */}
      <article className="surface-night relative mt-12 overflow-hidden rounded-[2rem] border p-7 shadow-lift md:p-10">
        <span aria-hidden className="night-wash" />
        <Glyph
          id="open-book"
          size={150}
          strokeWidth={1}
          className="pointer-events-none absolute -right-4 -top-4 hidden text-white/[0.07] md:block"
        />
        <div className="relative max-w-2xl">
          <div className="text-[11px] font-medium uppercase tracking-[0.22em] text-[rgb(var(--gold-bright))]">
            Today's meditation
          </div>
          <h2 className="mt-3 text-balance font-serif text-3xl leading-tight text-white md:text-[2.6rem]">
            {today.entry.title}
          </h2>
          <ScriptureQuote
            tone="night"
            size="sm"
            className="mt-5 border-l-2 border-[rgb(var(--gold)/0.6)] pl-4"
            text={today.entry.verseText}
            reference={today.entry.reference}
          />
          <p className="mt-5 line-clamp-3 text-sm leading-relaxed text-white/75">{today.entry.body}</p>
          <Link href={`/devotional/${todaySlug}`} className="btn btn-primary mt-7">
            Read today's meditation
            <span aria-hidden>→</span>
          </Link>
        </div>
      </article>

      <Section
        id="library"
        title="The full library"
        intro="A different meditation is featured each day, but you can read any of them at any time."
      >
        <DevotionalLibrary items={items} groups={groups} todaySlug={todaySlug} />
      </Section>

      <ScriptureBand text={`“${bible("Psalm 119:105")}”`} reference="Psalm 119:105" />
    </Page>
  );
}
