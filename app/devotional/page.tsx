import TodaysMeditation from "@/components/calendar/TodaysMeditation";
import { devotional } from "@/data/devotional";
import { getBook } from "@/data/bible/canon";
import { slugifyDevotional } from "@/lib/devotional-slug";
import { PageHero } from "@/components/ui/Tile";
import { Page, ScriptureBand, Section } from "@/components/ui/kit";
import DevotionalLibrary from "@/components/DevotionalLibrary";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Devotional library — ScriptureID",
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
  const made = new Date().toISOString().slice(0, 10);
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
        intro="Five minutes on one verse. Read today's, or browse them all."
        scripture={bible("Isaiah 40:8")}
        scriptureRef="Isaiah 40:8"
      />

      <TodaysMeditation made={made} />

      <Section
        id="library"
        title="The full library"
        intro="A different meditation is featured each day, but you can read any of them at any time."
      >
        <DevotionalLibrary items={items} groups={groups} made={made} />
      </Section>

      <ScriptureBand text={`“${bible("Psalm 119:105")}”`} reference="Psalm 119:105" />
    </Page>
  );
}
