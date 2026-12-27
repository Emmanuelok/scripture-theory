import { hang } from "@/lib/pictures";
import { nested } from "@/lib/quote";
import Link from "next/link";
import { notFound } from "next/navigation";
import { devotional, type DevotionalEntry } from "@/data/devotional";
import { findDevotional, slugifyDevotional } from "@/lib/devotional-slug";
import { referenceHref } from "@/lib/reference";
import { PageHero } from "@/components/ui/Tile";
import DevotionalWalk from "@/components/DevotionalWalk";
import { LinkCard, Page } from "@/components/ui/kit";
import ScriptureRef from "@/components/ScriptureRef";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return devotional.map((d) => ({ slug: slugifyDevotional(d.title) }));
}

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params;
  const found = findDevotional(slug);
  if (!found) return { title: "Devotional — ScriptureID" };
  return {
    title: `${found.entry.title} — ScriptureID`,
    description: `"${found.entry.verseText.slice(0, 160)}" — ${found.entry.reference}`,
  };
}

export default async function DevotionalEntryPage({ params }: { params: Params }) {
  const { slug } = await params;
  const found = findDevotional(slug);
  if (!found) notFound();
  const { entry, index } = found;

  const prev = devotional[(index - 1 + devotional.length) % devotional.length];
  const next = devotional[(index + 1) % devotional.length];

  const bibleHref = entry.bookId
    ? entry.verse
      ? `/verse/${entry.bookId}/${entry.chapter}/${entry.verse}`
      : `/bible/${entry.bookId}/${entry.chapter}`
    : referenceHref(entry.reference);

  const versePermalink =
    entry.bookId && entry.chapter && entry.verse
      ? `/verse/${entry.bookId}/${entry.chapter}/${entry.verse}`
      : null;

  return (
    <Page width="narrow">
      <PageHero
        window={hang(devotional)[index]}
        eyebrow={entry.reference}
        title={entry.title}
        intro="Read it slowly, then pray it out loud."
        actions={<DevotionalWalk entry={entry} glass={hang(devotional)[index]} />}
      />

      {/* Verse */}
      <figure className="surface-night relative mt-10 overflow-hidden border p-7 md:p-10">
        <figcaption className="relative text-sm font-medium text-[rgb(var(--gold-bright))]">
          <ScriptureRef reference={entry.reference} className="!text-[rgb(var(--gold-bright))]" /> · WEB
        </figcaption>
        <blockquote className="relative mt-4 font-serif text-2xl leading-snug text-white md:text-[2rem] md:leading-[1.3]">
          &ldquo;{nested(entry.verseText)}&rdquo;
        </blockquote>
      </figure>

      {/* Body — a single column at a comfortable reading measure */}
      <div className="mx-auto mt-10 max-w-[40rem] font-serif text-[1.2rem] leading-[1.8] text-ink-800 md:text-[1.3rem]">
        {entry.body.split("\n\n").map((para, i) => (
          <p key={i} className="mb-6 last:mb-0">
            {para}
          </p>
        ))}
      </div>

      {/* Prayer */}
      <div className="mx-auto mt-10 max-w-[40rem] rounded-3xl border border-flame-500/40 bg-flame-50 p-6 md:p-8">
        <div className="eyebrow">A prayer</div>
        <p className="mt-3 font-serif text-xl italic leading-relaxed text-ink-900 md:text-[1.4rem]">
          {entry.prayer}
        </p>
      </div>

      {/* Open in the Bible */}
      <div className="no-print mt-10 grid gap-3 md:grid-cols-2">
        {bibleHref && (
          <LinkCard
            href={bibleHref}
            glyph="open-book"
            title={`Read ${entry.reference} in context`}
            desc="Open the chapter and surrounding verses."
          />
        )}
        {versePermalink && (
          <LinkCard
            href={versePermalink}
            glyph="lamp"
            title="Share this verse"
            desc="It has its own page, with a card you can send to a friend."
          />
        )}
      </div>

      {/* Previous / next meditation */}
      <nav aria-label="More meditations" className="no-print mt-10 grid gap-3 sm:grid-cols-2">
        <StepLink entry={prev} direction="previous" />
        <StepLink entry={next} direction="next" />
      </nav>
    </Page>
  );
}

function StepLink({ entry, direction }: { entry: DevotionalEntry; direction: "previous" | "next" }) {
  const forward = direction === "next";
  return (
    <Link
      href={`/devotional/${slugifyDevotional(entry.title)}`}
      rel={forward ? "next" : "prev"}
      className={`card card-hover group block p-5 ${forward ? "text-right" : ""}`}
    >
      <div className="text-sm font-medium text-ink-500">
        {forward ? "Next" : "Previous"}
      </div>
      <div className="mt-1 font-serif text-lg leading-snug text-ink-900 group-hover:text-flame-700">
        {forward ? `${entry.title} →` : `← ${entry.title}`}
      </div>
      <div className="mt-0.5 text-xs text-ink-500">{entry.reference}</div>
    </Link>
  );
}
