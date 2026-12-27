import CohortHub from "@/components/CohortHub";
import { PageHero } from "@/components/ui/Tile";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Cohorts — ScriptureID",
  description: "Take Foundations of the Faith with a group of five to eight people.",
};

export default function CohortPage() {
  return (
    <section className="page mx-auto max-w-4xl px-5">
      <PageHero
        title="Course groups"
        intro="Take the course with five to eight people. Create a group and share the code."
        scripture={bible("Ecclesiastes 4:9")}
        scriptureRef="Ecclesiastes 4:9"
      />
      <div className="mt-10">
        <CohortHub />
      </div>
    </section>
  );
}
