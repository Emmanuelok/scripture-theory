import { PageHero } from "@/components/ui/Tile";
import FruitView from "@/components/FruitView";
import FruitFlower from "@/components/FruitFlower";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Fruit of the Spirit — ScriptureID",
  description:
    "A periodic, honest self-check on the nine facets of the fruit of the Spirit in Galatians 5:22-23: love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, self-control. You can follow the trend over time, and it stays on your device unless you turn on sync in your account.",
};

export default function FruitPage() {
  return (
    <section className="page mx-auto max-w-3xl px-5">
      <PageHero
        eyebrow="Sanctification · Fruit of the Spirit"
        title="Am I more like Jesus than I was last season?"
        intro={
          <>
            Sanctification is real, and it is the Spirit's work in us, not ours. This is an honest review of the nine
            facets of the fruit of the Spirit. Keep it on your device and bring it to one believer you trust.
          </>
        }
        scripture={bible("Galatians 5:22-23")}
        scriptureRef="Galatians 5:22-23"
      />

      <div className="mt-10">
        <FruitFlower />
      </div>

      <div className="mt-10">
        <FruitView />
      </div>
    </section>
  );
}
