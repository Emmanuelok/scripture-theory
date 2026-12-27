import Learn from "@/components/memory/Learn";
import { ScriptureBand } from "@/components/ui/kit";
import { recentDailyVerses } from "@/data/daily-verses";
import { BUNDLED_IDS } from "@/data/bible/translations";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Learn Bible verses by heart | ScriptureID",
  description: `Learn any passage by heart in any of ${BUNDLED_IDS.length} Bibles. Hear it, cover its words, type it and say it. ScriptureID tells you when to say it again.`,
};

// The verse of the day turns over at the UTC day; rebuild hourly so it is never stale.
export const revalidate = 3600;

export default function MemoryPage() {
  return (
    <>
      <Learn days={recentDailyVerses(new Date(), 7)} />
      <div className="page mx-auto max-w-6xl px-5"><ScriptureBand text={`“${bible("Psalm 119:11")}”`} reference="Psalm 119:11" /></div>
    </>
  );
}
