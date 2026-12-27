import MemoryTrainer from "@/components/MemoryTrainer";
import MemoryProgress from "@/components/MemoryProgress";
import VerseOfTheDay from "@/components/memory/VerseOfTheDay";
import { memoryVerses } from "@/data/memory";
import { DAILY_VERSES, recentDailyVerses } from "@/data/daily-verses";
import { PageHero } from "@/components/ui/Tile";
import { Page, ScriptureBand } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "Scripture Memory — Scripture Theory",
  description:
    "Hide God's Word in your heart with hand-picked public-domain verses and four practice levels: read, first letters, fill the blanks, recite. Your progress is saved on your device.",
};

// The verse of the day turns over at the UTC day; rebuild hourly so it is never stale.
export const revalidate = 3600;

export default function MemoryPage() {
  const days = recentDailyVerses(new Date(), 7);
  const today = days[0].verse;
  return (
    <Page>
      <PageHero
        eyebrow="Scripture Memory"
        title="Hide His Word"
        titleAccent="in your heart."
        intro={`Memorized Scripture is the deepest form of intimacy with Jesus that a believer carries through an ordinary day. There's a new verse every day (${DAILY_VERSES.length} of them before one comes round again) and ${memoryVerses.length} hand-picked verses across the great themes of the faith. You practise at four levels: read, first letters, fill the blanks, and recite. There are no streaks and no shame here, only unhurried time with the Word.`}
        scripture={bible("Psalm 119:11")}
        scriptureRef="Psalm 119:11"
        actions={
          <a href="#practice" className="btn btn-primary btn-lg">
            Practise today&apos;s verse
          </a>
        }
      />

      <VerseOfTheDay days={days} />

      {/* The four practice levels — visual key */}
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        <LevelCard step={1} title="Read" sub="Slow, aloud, in context." />
        <LevelCard step={2} title="First letters" sub="Recall with prompts." />
        <LevelCard step={3} title="Fill the blanks" sub="Most words gone." />
        <LevelCard step={4} title="Recite" sub="From a clean slate." />
      </div>

      <div id="practice" className="mt-10 scroll-mt-24">
        <MemoryTrainer initialVerseId={today.id} dailyVerses={days.map((d) => d.verse)} />
      </div>

      <div className="mt-10">
        <MemoryProgress />
      </div>

      <ScriptureBand
        text={`“${bible("Isaiah 40:8")}”`}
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
