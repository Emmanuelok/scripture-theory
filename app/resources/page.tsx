import { TOPICS, CATEGORIES } from "@/data/resources/topics";
import { CREEDS } from "@/data/resources/creeds";
import { GLOSSARY } from "@/data/resources/glossary";
import { DISCIPLINES } from "@/data/resources/disciplines";
import { hymns } from "@/data/hymns";
import { sermonLibrary } from "@/data/sermon-library";
import { kidsStories } from "@/data/kids-stories";
import { getSection } from "@/lib/site-map";
import { FIGURES } from "@/components/library/figures";
import LibraryHub, { type LibraryEntry, type LibraryShelf } from "@/components/library/LibraryHub";

export const metadata = {
  title: "Resources — Scripture Theory",
  description:
    "Every tool a believer needs for study and spiritual growth: a topical Scripture index, the historic creeds, a theological glossary, and a guide to the great spiritual disciplines.",
};

/**
 * The Library's front door. The page itself is static; it hands the client
 * a slim index of everything on the shelves (titles, one line, a deep link)
 * so the filter is instant without shipping the full texts.
 */
export default function ResourcesHub() {
  const library = getSection("library");
  const verses = TOPICS.reduce((n, t) => n + t.verses.length, 0);
  const sermonCount = sermonLibrary.reduce((n, p) => n + p.sermons.length, 0);

  const index: LibraryEntry[] = [
    ...library.groups.flatMap((g) =>
      g.items
        .filter((i) => i.href !== "/resources")
        .map((i) => ({
          kind: "Page" as const,
          title: i.title,
          desc: i.desc,
          href: i.href,
          extra: `${g.title} ${i.keywords ?? ""}`,
        })),
    ),
    ...TOPICS.map((t) => ({
      kind: "Topic" as const,
      title: t.title,
      desc: t.blurb,
      href: `/resources/topical-index#${t.slug}`,
      extra: `${t.category} ${t.verses.map((v) => v.ref).join(" ")}`,
    })),
    ...GLOSSARY.map((t) => ({
      kind: "Term" as const,
      title: t.word,
      desc: t.short,
      href: `/resources/glossary#${t.slug}`,
      extra: [t.hebrew?.translit, t.aramaic?.translit, t.greek?.translit, t.latin?.script].filter(Boolean).join(" "),
    })),
    ...CREEDS.map((c) => ({
      kind: "Creed" as const,
      title: c.name,
      desc: c.origin,
      href: `/resources/creeds#${c.slug}`,
      extra: c.era,
    })),
    ...DISCIPLINES.map((d) => ({
      kind: "Discipline" as const,
      title: d.name,
      desc: d.oneLine,
      href: `/resources/disciplines#${d.slug}`,
    })),
    ...FIGURES.map((f) => ({
      kind: "Figure" as const,
      title: f.title,
      desc: f.blurb,
      href: f.href,
      extra: f.group,
    })),
    ...hymns.map((h) => ({
      kind: "Hymn" as const,
      title: h.title,
      desc: `${h.author} · ${h.year}`,
      href: `/hymns#${h.id}`,
      extra: h.verses[0]?.split("\n")[0] ?? "",
    })),
    ...sermonLibrary.map((p) => ({
      kind: "Preacher" as const,
      title: p.name,
      desc: p.era,
      href: `/sermon-library#${p.id}`,
      extra: `${p.tradition} ${p.sermons.map((s) => s.title).join(" ")}`,
    })),
    ...kidsStories.map((k) => ({
      kind: "Story" as const,
      title: k.title,
      desc: `${k.reference} · ${k.age}`,
      href: `/kids#${k.id}`,
      extra: k.bigIdea,
    })),
  ];

  // One topic from each category, so the sample shows the index's range.
  const sampleTopics = CATEGORIES.map((c) => TOPICS.find((t) => t.category === c))
    .filter((t): t is (typeof TOPICS)[number] => Boolean(t))
    .map((t) => ({ title: t.title, href: `/resources/topical-index#${t.slug}` }));

  // Terms that carry an original-language word — the hub shows one a day.
  const words = GLOSSARY.filter((t) => t.hebrew || t.greek)
    .slice(0, 60)
    .map((t) => {
      const o = t.hebrew ?? t.greek!;
      return {
        slug: t.slug,
        word: t.word,
        short: t.short,
        script: o.script,
        translit: o.translit,
        lang: t.hebrew ? ("Hebrew" as const) : ("Greek" as const),
      };
    });

  const shelf: LibraryShelf = {
    counts: {
      topics: TOPICS.length,
      verses,
      terms: GLOSSARY.length,
      creeds: CREEDS.length,
      disciplines: DISCIPLINES.length,
      figures: FIGURES.length,
      hymns: hymns.length,
      preachers: sermonLibrary.length,
      sermons: sermonCount,
      stories: kidsStories.length,
    },
    sampleTopics,
    words,
    creeds: CREEDS.map((c) => ({ name: c.name, era: c.era, href: `/resources/creeds#${c.slug}` })),
    disciplines: DISCIPLINES.map((d) => ({ name: d.name, href: `/resources/disciplines#${d.slug}` })),
    hymnLine: {
      title: hymns[0].title,
      author: hymns[0].author,
      lines: hymns[0].verses[0].split("\n").slice(0, 2),
      href: `/hymns#${hymns[0].id}`,
    },
    preachers: sermonLibrary.slice(0, 7).map((p) => ({ name: p.name, href: `/sermon-library#${p.id}` })),
    stories: kidsStories.slice(0, 6).map((k) => ({ title: k.title, href: `/kids#${k.id}` })),
  };

  return <LibraryHub index={index} shelf={shelf} />;
}
