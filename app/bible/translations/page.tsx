import { translations, translationOrder, EDITORIAL_NOTE } from "@/data/bible/translations";
import { seed } from "@/data/bible/seed";
import TranslationFinder, { type TranslationCard } from "@/components/bible/TranslationFinder";
import CountUp from "@/components/ui/CountUp";
import { PageHero, Tile } from "@/components/ui/Tile";
import { Glyph } from "@/components/ui/Glyph";
import { Page, Section, Stat } from "@/components/ui/kit";

export const metadata = {
  title: "Translations — Scripture Theory",
  description:
    "Every Bible translation on Scripture Theory, with its language, its era, and the human translators who made it. We never machine-translate Scripture.",
};

export default function TranslationsPage() {
  const seeded = new Set(seed.map((c) => c.translation));
  const englishCount = translationOrder.filter((id) => translations[id].language === "English").length;
  const langCount = new Set(translationOrder.map((id) => translations[id].language)).size;

  const items: TranslationCard[] = translationOrder.map((id) => {
    const t = translations[id];
    return {
      id,
      name: t.name,
      abbrev: t.abbrev,
      language: t.language,
      languageNative: t.languageNative,
      year: t.year,
      publisher: t.publisher,
      license: t.license,
      note: t.note,
      requiresKey: t.requiresKey,
      seeded: seeded.has(id),
    };
  });

  return (
    <Page>
      <PageHero
        eyebrow="The translations we serve"
        title="Every edition here was made"
        titleAccent="by named human translators."
        intro={`We serve ${translationOrder.length} editions in ${langCount} languages, ${englishCount} of them in English. Each one is a published translation, and we never machine-translate Scripture.`}
        actions={
          <a href="#editions" className="btn btn-primary btn-lg">
            Find an edition
          </a>
        }
        aside={
          <div className="card grid grid-cols-3 gap-4 p-6 md:p-8">
            <Stat value={<CountUp value={translationOrder.length} />} label="Translations" />
            <Stat value={<CountUp value={langCount} />} label="Languages" />
            <Stat value={<CountUp value={seeded.size} />} label="Seeded offline" />
          </div>
        }
      />

      <Tile
        size="wide"
        tone="dark"
        eyebrow="Our editorial standard"
        title="What we serve and what we leave out"
        sub={EDITORIAL_NOTE}
        glyph={<Glyph id="shield" size={100} />}
        className="reveal mt-12"
      />

      {/* Every edition — searchable, by language, one tap to read in it */}
      <Section
        id="editions"
        eyebrow="Every edition"
        title="Choose the one you read in"
        intro="Search by name or narrow by language. “Read in” sets that edition as your reading translation on this device and opens the chapter you were last in."
      >
        <TranslationFinder items={items} />
      </Section>

      {/* How chapters load */}
      <Tile
        size="wide"
        tone="dark"
        eyebrow="How chapters load"
        title="We look for each chapter in three places, in this order"
        glyph={<Glyph id="library" size={100} />}
        className="reveal mt-16"
      >
        <ol className="mt-4 space-y-3 text-sm text-ink-300 leading-relaxed">
          <li className="flex gap-3">
            <span className="font-serif text-flame-300 text-lg leading-none">01</span>
            <span>
              <strong className="text-ink-50">On-disk seed.</strong> A small set of hand-verified
              chapters bundled in the repo for instant offline reading.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-serif text-flame-300 text-lg leading-none">02</span>
            <span>
              <strong className="text-ink-50">Ingested catalog.</strong> When{" "}
              <code className="bg-ink-800/60 px-1.5 py-0.5 rounded text-xs">npm run ingest-bible</code>{" "}
              has been run, the full WEB / KJV / ASV / DRA / Almeida live in the build.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-serif text-flame-300 text-lg leading-none">03</span>
            <span>
              <strong className="text-ink-50">Live, server-cached fetch</strong> from{" "}
              <code className="bg-ink-800/60 px-1.5 py-0.5 rounded text-xs">bible-api.com</code>{" "}
              (free, public-domain). The first visitor pays the round-trip; everyone after them
              gets the cached chapter for 24 hours.
            </span>
          </li>
        </ol>
      </Tile>
    </Page>
  );
}

