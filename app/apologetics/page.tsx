import ApologeticsView from "@/components/ApologeticsView";
import { apologetics } from "@/data/apologetics";
import { PageHero } from "@/components/ui/Tile";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Hard questions — ScriptureID",
  description: "Honest answers to hard questions about God, the Bible, Jesus, suffering, science and other religions.",
};

export default function ApologeticsPage() {
  return (
    <section className="page mx-auto max-w-4xl px-5">
      <PageHero
        title="Answers to hard questions"
        intro={`${apologetics.length} answers to hard questions about God, the Bible, suffering and science.`}
        scripture={bible("1 Peter 3:15 | Always be … and respect")}
        scriptureRef="1 Peter 3:15"
      />

      <div className="mt-10">
        <ApologeticsView />
      </div>

      <div className="mt-16 rounded-3xl bg-ink-900 text-ink-50 p-8 md:p-12 text-center relative overflow-hidden">
        <div className="relative">
          <p className="font-serif text-2xl md:text-3xl leading-snug italic">
            {bible("Isaiah 1:18 | Come now … the LORD")}
          </p>
          <p className="mt-2 text-ink-300">Isaiah 1:18</p>
        </div>
      </div>
    </section>
  );
}
