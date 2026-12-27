import FruitView from "@/components/FruitView";
import FruitFlower from "@/components/FruitFlower";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "Fruit of the Spirit — Scripture Theory",
  description:
    "A periodic, honest self-check on the nine facets of the fruit of the Spirit in Galatians 5:22-23: love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, self-control. You can follow the trend over time, and it stays on your device unless you turn on sync in your account.",
};

export default function FruitPage() {
  return (
    <section className="mx-auto max-w-3xl px-5 pt-12 pb-20">
      <span className="text-xs uppercase tracking-widest text-flame-700">
        Sanctification · Fruit of the Spirit
      </span>
      <h1 className="font-serif text-4xl md:text-5xl mt-2 text-ink-900 leading-tight">
        Am I more like Jesus than I was last season?
      </h1>
      <p className="mt-4 text-ink-700 max-w-2xl leading-relaxed">
        Sanctification is real, and it is the Spirit's work in us, not ours. This is an honest
        review of the nine facets of the fruit of the Spirit. Keep it on your device and bring
        it to one believer you trust.
      </p>
      <p className="mt-2 text-xs text-ink-500">
        "{bible("Galatians 5:22-23")}" —
        Galatians 5:22-23
      </p>

      <div className="mt-10">
        <FruitFlower />
      </div>

      <div className="mt-10">
        <FruitView />
      </div>
    </section>
  );
}
