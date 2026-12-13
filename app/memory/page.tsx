import MemoryTrainer from "@/components/MemoryTrainer";
import MemoryProgress from "@/components/MemoryProgress";
import { thisWeeksVerse, memoryVerses } from "@/data/memory";
import { PageHero, Tile } from "@/components/ui/Tile";
import { Glyph } from "@/components/ui/Glyph";
import { Page, ScriptureBand } from "@/components/ui/kit";

export const metadata = {
  title: "Scripture Memory — Scripture Theory",
  description:
    "Hide God's Word in your heart. Curated public-domain verses with four practice levels: read, first letters, fill the blanks, recite. Progress saved on your device.",
};

// "This week's verse" rotates weekly; rebuild daily so the header is fresh
// without taxing the cache.
export const revalidate = 86_400;

export default function MemoryPage() {
  const week = thisWeeksVerse();
  return (
    <Page>
      <PageHero
        eyebrow="Scripture Memory"
        title="Hide His Word"
        titleAccent="in your heart."
        intro={`Memorized Scripture is the deepest form of intimacy with Jesus a believer carries through an ordinary day. ${memoryVerses.length} verses, hand-picked across the great themes of the faith. Four practice levels — read, first letters, fill the blanks, recite. No streaks, no shame, no notifications. Just a quiet rhythm with the Word.`}
        scripture="I have stored up your word in my heart, that I might not sin against you."
        scriptureRef="Psalm 119:11"
        actions={
          <a href="#practice" className="btn btn-primary btn-lg">
            Practise this week&apos;s verse
          </a>
        }
      />

      {/* This week's verse — hero */}
      <Tile
        size="wide"
        tone="dark"
        eyebrow="This week"
        title={week.ref}
        glyph={<Glyph id="memory" size={120} />}
        className="reveal mt-12"
      >
        <blockquote className="mt-4 prose-scripture text-flame-100/90 italic text-lg leading-relaxed border-l-2 border-flame-500/70 pl-4 max-w-2xl">
          &ldquo;{week.text}&rdquo;
        </blockquote>
        {week.why && (
          <p className="mt-3 text-sm text-ink-300 leading-relaxed max-w-2xl">{week.why}</p>
        )}
      </Tile>

      {/* The four practice levels — visual key */}
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        <LevelCard step={1} title="Read" sub="Slow, aloud, in context." />
        <LevelCard step={2} title="First letters" sub="Recall, prompted." />
        <LevelCard step={3} title="Fill the blanks" sub="Most words gone." />
        <LevelCard step={4} title="Recite" sub="From a clean slate." />
      </div>

      <div id="practice" className="mt-10 scroll-mt-24">
        <MemoryTrainer initialVerseId={week.id} />
      </div>

      <div className="mt-10">
        <MemoryProgress />
      </div>

      <ScriptureBand
        text="“The grass withers, the flower fades, but the word of our God will stand forever.”"
        reference="Isaiah 40:8"
      />
    </Page>
  );
}

function LevelCard({ step, title, sub }: { step: number; title: string; sub: string }) {
  return (
    <div className="card p-4 md:p-5">
      <div className="flex items-baseline gap-2">
        <span className="tabular font-serif text-2xl text-flame-700">{String(step).padStart(2, "0")}</span>
        <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-ink-500">Level</span>
      </div>
      <div className="mt-1 font-serif text-lg text-ink-900">{title}</div>
      <div className="mt-0.5 text-xs text-ink-500">{sub}</div>
    </div>
  );
}
