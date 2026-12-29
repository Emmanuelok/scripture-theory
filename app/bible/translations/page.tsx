import { editionTotals, worldEditions } from "@/lib/server/bible/editions";
import { bundledTranslations, EDITORIAL_NOTE, translations, type BundledId } from "@/data/bible/translations";
import { availableTranslations } from "@/lib/bible";
import { manifest } from "@/lib/server/bible/store";
import TranslationFinder, { type TranslationCard } from "@/components/bible/TranslationFinder";
import CountUp from "@/components/ui/CountUp";
import { PageHero, Tile } from "@/components/ui/Tile";
import { Glyph } from "@/components/ui/Glyph";
import { Page, Section, Stat } from "@/components/ui/kit";

export const metadata = {
  title: "Translations — ScriptureID",
  description: "Find complete Bibles, Testaments and individual books by language, title or translation code. Read every edition here on ScriptureID.",
};

export default function TranslationsPage() {
  const ids = availableTranslations();
  const totals = editionTotals(ids);
  const held = totals.offline;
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
      iso: t.iso,
    };
  });

  return (
    <Page>
      <PageHero
        title="Bible translations"
        intro={`Read every edition here on ScriptureID. Explore ${totals.english} English editions or find Scripture in your own language and script.`}
        actions={
          <a href="#editions" className="btn btn-primary btn-lg">
            Find an edition
          </a>
        }
        aside={
          <div className="card grid grid-cols-2 gap-6 p-6 sm:grid-cols-3 md:p-8">
            <Stat value={<CountUp value={totals.editions} />} label="Editions" />
            <Stat value={<CountUp value={totals.languages} />} label="Languages" />
            <Stat value={<CountUp value={totals.bibles} />} label="Complete Bibles" />
          </div>
        }
      />

      {/* Every edition — searchable, by language, one tap to read in it */}
      <Section
        id="editions"
        eyebrow="Every edition"
        title="Choose a translation"
        intro={`${totals.newTestaments} New Testaments, ${totals.oldTestaments} Old Testaments and ${totals.collections} other collections are listed separately from complete Bibles. Some include only a few chapters. Editions marked “draft” are still under revision.`}
      >
        <TranslationFinder items={items} world={worldEditions} />
      </Section>

      <Tile
        size="wide"
        tone="dark"
        eyebrow="Our editorial standard"
        title="The Bibles in our study reader"
        sub={EDITORIAL_NOTE}
        glass="handed-down"
        className="reveal mt-12"
      />

      {/* Where the words come from */}
      <Tile
        size="wide"
        tone="dark"
        eyebrow="Where the words come from"
        title={`${held} complete Bibles available offline`}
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
              <strong className="text-ink-50">Proved word for word.</strong> Every hosted text was compared with
              the file its publisher or a public library of Bibles gives out. Where an edition leaves a verse out or prints
              two as one, the page says so.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-serif text-flame-300 text-lg leading-none">03</span>
            <span>
              <strong className="text-ink-50">Read online.</strong> Open other editions here with an internet connection.
              Each edition lists the books and chapters available in its own numbering, along with its credits and licence.
            </span>
          </li>
        </ol>
      </Tile>
    </Page>
  );
}

