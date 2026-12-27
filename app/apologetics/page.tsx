import ApologeticsView from "@/components/ApologeticsView";
import { apologetics } from "@/data/apologetics";
import { PageHero } from "@/components/ui/Tile";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "Apologetics — Scripture Theory",
  description: `${apologetics.length} pastoral answers to the hardest questions believers are asked about God, the Bible, Jesus, suffering, science, other religions, hell, sexuality, and hypocrisy, offered with meekness and fear.`,
};

export default function ApologeticsPage() {
  return (
    <section className="mx-auto max-w-4xl px-5 pt-12 pb-24">
      <PageHero
        eyebrow="Apologetics"
        title="Always be ready"
        titleAccent="to give a reason."
        intro={`This is a pastoral guide, not a debate manual. It answers the hardest questions people ask, including the ones you ask yourself in the dark. Each of the ${apologetics.length} answers draws on Scripture and 2,000 years of Christian thought, and each is offered with meekness and fear.`}
        scripture={bible("1 Peter 3:15 | Always be … and respect")}
        scriptureRef="1 Peter 3:15"
      />

      <div className="mt-10">
        <ApologeticsView />
      </div>

      <div className="mt-16 rounded-3xl bg-ink-900 text-ink-50 p-8 md:p-12 text-center relative overflow-hidden">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-90"
          style={{
            background:
              "radial-gradient(60% 50% at 50% 0%, rgba(249,115,22,0.22), transparent 60%)",
          }}
        />
        <div className="relative">
          <p className="font-serif text-2xl md:text-3xl leading-snug italic">
            "{bible("Isaiah 1:18 | Come now … the LORD")}"
          </p>
          <p className="mt-2 text-ink-300">Isaiah 1:18</p>
        </div>
      </div>
    </section>
  );
}
