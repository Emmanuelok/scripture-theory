import Link from "next/link";
import { FACTS } from "@/lib/facts";
import { translationOrder, translations } from "@/data/bible/translations";
import ContinueReadingCard from "@/components/ContinueReadingCard";
import BookGrid from "@/components/BookGrid";
import GoToReference from "@/components/bible/GoToReference";
import { KeptBooks } from "@/components/bible/KeepOffline";
import { TOTAL_CHAPTERS } from "@/components/bible/books";
import { Tile, Bento, PageHero } from "@/components/ui/Tile";
import { Glyph } from "@/components/ui/Glyph";
import { LinkCard, NightPanel, Page, Reveal, ScriptureBand, Section } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { nested, quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "The Bible — ScriptureID",
  description: "Read, listen to and study the Bible. Highlight verses, take notes and compare translations.",
};

const QUICK_START = [
  { href: "/bible/john/3", title: "John 3", sub: `${bible("John 3:16 | For God so loved the world")}…` },
  { href: "/bible/romans/8", title: "Romans 8", sub: "No condemnation and no separation from God's love." },
  { href: "/bible/psalms/23", title: "Psalm 23", sub: bible("Psalm 23:1 | The LORD is my shepherd") },
  { href: "/bible/matthew/5", title: "Matthew 5", sub: "The Sermon on the Mount." },
  { href: "/bible/genesis/1", title: "Genesis 1", sub: `${bible("Genesis 1:1 | In the beginning God created")}…` },
  { href: "/bible/revelation/22", title: "Revelation 22", sub: bible("Revelation 22:7 | Behold, I am coming soon") },
];

export default function BiblePage() {
  return (
    <Page>
      <PageHero
        title="The Bible"
        intro={`Explore ${FACTS.editions.toLocaleString("en-US")} Scripture editions in ${FACTS.editionLanguages.toLocaleString("en-US")} languages, including ${FACTS.bibles} complete Bibles.`}
        actions={
          <>
            <a href="#books" className="btn btn-primary btn-lg">
              <Glyph id="open-book" size={18} strokeWidth={1.7} />
              Choose a book
            </a>
            <Link href="/bible/translations#editions" className="btn btn-outline btn-lg">
              <Glyph id="library" size={18} />
              All translations
            </Link>
            <Link href="/search" className="btn btn-outline btn-lg">
              <Glyph id="search" size={17} strokeWidth={1.8} />
              Search the Bible
            </Link>
          </>
        }
        aside={
          <NightPanel>
            <GoToReference />
            <div className="mt-5 border-t border-white/10 pt-5">
              <ContinueReadingCard />
            </div>
          </NightPanel>
        }
      />

      {/* The 66 books: a window for each, which is what most readers came for */}
      <section id="books" aria-labelledby="books-h" className="book-hall nave" data-theme="dark">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div>
            <h2 id="books-h" className="font-display text-4xl leading-[1.05] text-white md:text-6xl">
              All sixty-six books
            </h2>
            <p className="mt-3 text-base text-white/80">Choose a book to read.</p>
          </div>
          <p className="tabular text-sm text-white/75">
            {TOTAL_CHAPTERS.toLocaleString("en-US")} chapters · {FACTS.bibles} complete Bibles in {FACTS.bibleLanguages} languages
          </p>
        </div>
        <div className="mt-8">
          <BookGrid />
        </div>
      </section>

      {/* Books saved for reading with no connection (nothing until one is kept) */}
      <KeptBooks className="mt-10" />

      {/* Quick doors */}
      <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 md:mt-14">
        <Reveal>
          <LinkCard
            href="/read"
            glyph="scroll"
            title="Reading plans"
            desc="Plans for John in 30 days, the Psalms, or the whole New Testament."
            className="h-full"
          />
        </Reveal>
        <Reveal delay={60}>
          <LinkCard
            href="/memory"
            glyph="memory"
            title="Verses by heart"
            desc="Hear it, cover its words, type it and say it. We tell you when to say it again."
            className="h-full"
          />
        </Reveal>
        <Reveal delay={120}>
          <LinkCard
            href="/bible/my"
            glyph="bookmark"
            title="Highlights & notes"
            desc="Everything you have marked, in Bible order."
            badge="Private"
            className="h-full"
          />
        </Reveal>
        <Reveal delay={180}>
          <LinkCard
            href="/bible/translations"
            glyph="library"
            title="Translations"
            desc="Every Bible here, and who made it."
            className="h-full"
          />
        </Reveal>
      </div>

      {/* Quick-start passages */}
      <Section eyebrow="Not sure where to begin?" title="Start here">
        <Bento>
          <Tile
            href="/bible/john/3"
            size="hero"
            tone="dark"
            eyebrow="The verse everyone knows"
            title="John 3"
            tag="Nicodemus by night"
            sub="Jesus talks with Nicodemus at night. This chapter holds the best-known verse in the Bible."
            glyph={<Glyph id="lamp" size={120} />}
          >
            <blockquote className="mt-4 border-l-2 border-flame-500/70 pl-3 text-flame-100/90 italic text-sm leading-relaxed">
              &ldquo;{nested(bible("John 3:16 | For God … only Son"))}&rdquo;
              <span className="block not-italic text-sm text-flame-300 mt-1.5 tracking-wide">
                — John 3:16 (BSB)
              </span>
            </blockquote>
          </Tile>

          {QUICK_START.slice(1, 7).map((q) => (
            <Tile
              key={q.href}
              href={q.href}
              eyebrow="Open now"
              title={q.title}
              sub={q.sub}
              glyph={<Glyph id="open-book" size={48} />}
            />
          ))}
        </Bento>
      </Section>

      {/* Translations catalog promo */}
      <Reveal className="mt-16 md:mt-20">
        <Tile
          href="/bible/translations"
          size="wide"
          tone="dark"
          eyebrow="Translations"
          title={
            <>
              The translations we serve{" "}
              <span className="text-flame-300">and the people who made them.</span>
            </>
          }
          sub={`Browse ${FACTS.editions.toLocaleString("en-US")} editions by language, script or title. Read a complete Bible, a Testament or a selection of books.`}
          glyph={<Glyph id="library" size={64} />}
        >
          <div className="mt-4 flex flex-wrap gap-1.5">
            {translationOrder.slice(0, 8).map((t) => (
              <span
                key={t}
                className="inline-flex items-center bg-ink-800/60 border border-ink-700/60 px-2.5 py-0.5 text-sm text-flame-300"
                title={translations[t]?.name}
              >
                {translations[t]?.abbrev ?? t}
              </span>
            ))}
            <span className="px-2 py-0.5 text-sm text-flame-300">+ {(FACTS.editions - 8).toLocaleString("en-US")} more →</span>
          </div>
        </Tile>
      </Reveal>

      <ScriptureBand text={`“${bible("2 Timothy 3:16 | All Scripture is God-breathed")}”`} reference="2 Timothy 3:16" />
    </Page>
  );
}
