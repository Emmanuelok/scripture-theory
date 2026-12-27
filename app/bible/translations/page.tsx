import { bundledTranslations, EDITORIAL_NOTE, translations, type BundledId } from "@/data/bible/translations";
import { availableTranslations } from "@/lib/bible";
import { manifest } from "@/lib/server/bible/store";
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
  const ids = availableTranslations();
  const languages = new Set(ids.map((id) => translations[id].language)).size;
  const held = bundledTranslations.length;
  const verses = bundledTranslations.reduce((n, id) => n + manifest[id].verses, 0);

  const items: TranslationCard[] = ids.map((id) => {
    const t = translations[id];
    return {
      id,
      name: t.name,
      nameEn: t.nameEn,
      abbrev: t.abbrev,
      language: t.language,
      languageNative: t.languageNative,
      year: t.year,
      publisher: t.publisher,
      license: t.license,
      note: t.note,
      requiresKey: t.requiresKey,
      verses: t.bundled ? manifest[id as BundledId].verses : undefined,
      attribution: t.attribution,
    };
  });

  return (
    <Page>
      <PageHero
        eyebrow="The translations we serve"
        title="Every edition here was made"
        titleAccent="by human translators."
        intro={`You can read ${ids.length} Bibles here in ${languages} languages. Each one is a published translation, and we never machine-translate Scripture.`}
        actions={
          <a href="#editions" className="btn btn-primary btn-lg">
            Find an edition
          </a>
        }
        aside={
          <div className="card grid grid-cols-3 gap-4 p-6 md:p-8">
            <Stat value={<CountUp value={ids.length} />} label="Bibles" />
            <Stat value={<CountUp value={languages} />} label="Languages" />
            <Stat value={<CountUp value={held} />} label="Held on our own server" />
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

      {/* Where the words come from */}
      <Tile
        size="wide"
        tone="dark"
        eyebrow="Where the words come from"
        title={`${held} whole Bibles, kept here and checked against their sources`}
        glyph={<Glyph id="library" size={100} />}
        className="reveal mt-16"
      >
        <ol className="mt-4 space-y-3 text-sm text-ink-300 leading-relaxed">
          <li className="flex gap-3">
            <span className="font-serif text-flame-300 text-lg leading-none">01</span>
            <span>
              <strong className="text-ink-50">Our own copy.</strong> {verses.toLocaleString("en-US")} verses stand on our own
              server, so a chapter opens without asking anyone else, and a book you keep stays readable offline.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-serif text-flame-300 text-lg leading-none">02</span>
            <span>
              <strong className="text-ink-50">Proved word for word.</strong> Every verse of every Bible was compared with
              the file its publisher or a public library of Bibles gives out. Where an edition leaves a verse out or prints
              two as one, the page says so.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-serif text-flame-300 text-lg leading-none">03</span>
            <span>
              <strong className="text-ink-50">Read live.</strong> The Bible in Basic English comes from bible-api.com when
              you open it, because its rights outside the United States are not settled. We do not store it.
            </span>
          </li>
        </ol>
      </Tile>
    </Page>
  );
}

