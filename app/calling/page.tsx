import { PageHero } from "@/components/ui/Tile";
import CallingView from "@/components/CallingView";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Calling — ScriptureID",
  description: "Seven steps to help you find your calling.",
};

export default function CallingPage() {
  return (
    <section className="page mx-auto max-w-3xl px-5">
      <PageHero
        title="Calling"
        intro="Seven steps to pray and think about what God is calling you to do. Your answers stay on your device."
        scripture={bible("1 Thessalonians 5:24")}
        scriptureRef="1 Thessalonians 5:24"
      />

      <div className="mt-10">
        <CallingView />
      </div>
    </section>
  );
}
