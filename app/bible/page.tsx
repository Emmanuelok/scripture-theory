import Link from "next/link";
import { bibleLanguages, translationOrder, translations } from "@/data/bible/translations";
import ContinueReadingCard from "@/components/ContinueReadingCard";
import BookGrid from "@/components/BookGrid";
import CanonGrid from "@/components/CanonGrid";
import GoToReference from "@/components/bible/GoToReference";
import { KeptBooks } from "@/components/bible/KeepOffline";
import { TOTAL_CHAPTERS } from "@/components/bible/books";
import CountUp from "@/components/ui/CountUp";
import { Tile, Bento, PageHero } from "@/components/ui/Tile";
import { Glyph } from "@/components/ui/Glyph";
import { LinkCard, NightPanel, Page, Reveal, ScriptureBand, Section, Stat } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "The Bible — Scripture Theory",
  description:
    "Read and study the Bible. You can highlight verses, take notes, save bookmarks, compare translations side by side, listen, and share.",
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
        eyebrow="The Bible"
        title="The Word of God,"
        titleAccent="in your hands"
        intro="Open any chapter to highlight, bookmark, and take notes. You can listen to it read aloud in a natural-sounding computer voice or share a verse with a friend, and your study is saved on your device."
        actions={
          <>
            <a href="#books" className="btn btn-primary btn-lg">
              <Glyph id="open-book" size={18} strokeWidth={1.7} />
              Choose a book
            </a>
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
            title="Scripture memory"
            desc="Learn verses in steps: read, first letters, fill the blanks, recite."
            className="h-full"
          />
        </Reveal>
        <Reveal delay={120}>
          <LinkCard
            href="/bible/my"
            glyph="bookmark"
            title="Highlights & notes"
            desc="Everything you have marked, in canonical order."
            badge="Private"
            className="h-full"
          />
        </Reveal>
        <Reveal delay={180}>
          <LinkCard
            href="/bible/translations"
            glyph="library"
            title="Translations"
            desc="Every edition we serve, and who made each one."
            className="h-full"
          />
        </Reveal>
      </div>

      {/* The 66 books — what most readers came for */}
      <Section
        id="books"
        eyebrow="Old & New Testament"
        title="Find a book"
        intro="Type a few letters, or narrow by testament and by the kind of writing."
      >
        <BookGrid />
      </Section>

      {/* Canon panorama */}
      <Section eyebrow="At a glance" title="Sixty-six books that tell one Story">
        <div className="reveal mb-6 grid grid-cols-3 gap-4 md:max-w-xl">
          <Stat value={<CountUp value={66} />} label="Books" />
          <Stat value={<CountUp value={TOTAL_CHAPTERS} />} label="Chapters" />
          <Stat value={<CountUp value={translationOrder.length} />} label="Translations" />
        </div>
        <Reveal>
          <CanonGrid />
        </Reveal>
      </Section>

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
            sub="The conversation that gave the church its most loved sentence. Try reading it aloud tonight, slowly."
            glyph={<Glyph id="lamp" size={120} />}
          >
            <blockquote className="mt-4 border-l-2 border-flame-500/70 pl-3 text-flame-100/90 italic text-sm leading-relaxed">
              "{bible("John 3:16 | For God … only Son")}"
              <span className="block not-italic text-[11px] text-flame-300 mt-1.5 tracking-wide">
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
          sub={`${translationOrder.length} Bibles in ${bibleLanguages.length} languages, from the Vulgate to Asante Twi. See who made each one, when, and what it asks of you.`}
          glyph={<Glyph id="library" size={64} />}
        >
          <div className="mt-4 flex flex-wrap gap-1.5">
            {translationOrder.map((t) => (
              <span
                key={t}
                className="inline-flex items-center rounded-full bg-ink-800/60 border border-ink-700/60 px-2.5 py-0.5 text-[10px] uppercase tracking-widest text-flame-300"
                title={translations[t]?.name}
              >
                {translations[t]?.abbrev ?? t}
              </span>
            ))}
          </div>
        </Tile>
      </Reveal>

      <ScriptureBand text={`“${bible("2 Timothy 3:16 | All Scripture is God-breathed")}”`} reference="2 Timothy 3:16" />
    </Page>
  );
}
