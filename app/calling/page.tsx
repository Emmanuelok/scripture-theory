import { PageHero } from "@/components/ui/Tile";
import CallingView from "@/components/CallingView";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Calling — ScriptureID",
  description:
    "A seven-step walk for discerning your vocation, ministry, and direction in life. It covers love, wiring, the world's need, the Word, wise counsel, sensed direction, and the next obedient step.",
};

export default function CallingPage() {
  return (
    <section className="page mx-auto max-w-3xl px-5">
      <PageHero
        eyebrow="Practice · Calling"
        title="What is the Lord calling you to?"
        intro="Seven unhurried steps. Your answers stay on your device, and you can come back to them for months."
        scripture={bible("1 Thessalonians 5:24")}
        scriptureRef="1 Thessalonians 5:24"
      />

      <div className="mt-10">
        <CallingView />
      </div>
    </section>
  );
}
