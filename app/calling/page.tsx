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
        intro={
          <>
            Vocational discernment is rarely a single moment. It is a slow listening across love, the way you're wired,
            the need you see in the world, the Word, the wise, and the inward witness of the Spirit. There are seven
            steps, your answers are saved on your device, and you can come back to them over months.
          </>
        }
        scripture={bible("1 Thessalonians 5:24")}
        scriptureRef="1 Thessalonians 5:24"
      />

      <div className="mt-10">
        <CallingView />
      </div>
    </section>
  );
}
