import { PageHero } from "@/components/ui/Tile";
import FruitView from "@/components/FruitView";
import FruitFlower from "@/components/FruitFlower";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Fruit of the Spirit — ScriptureID",
  description: "Check how you are growing in love, joy, peace, patience, kindness, goodness, faithfulness, gentleness and self-control.",
};

export default function FruitPage() {
  return (
    <section className="page mx-auto max-w-3xl px-5">
      <PageHero
        title="Fruit of the Spirit"
        intro="Go through the nine and see where you are growing and where you need help."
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
