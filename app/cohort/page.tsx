import CohortHub from "@/components/CohortHub";
import { PageHero } from "@/components/ui/Tile";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Cohorts — ScriptureID",
  description:
    "Walk through Foundations of the Faith over twelve weeks in a group of five to eight believers who share one prayer thread. Create a cohort or join one with a code.",
};

export default function CohortPage() {
  return (
    <section className="page mx-auto max-w-4xl px-5">
      <PageHero
        eyebrow="Cohorts"
        title="Take the course"
        titleAccent="with a small group."
        intro="Walk the twelve weeks with five to eight people you love. Create a group and share the code."
        scripture={bible("Ecclesiastes 4:9")}
        scriptureRef="Ecclesiastes 4:9"
      />
      <div className="mt-10">
        <CohortHub />
      </div>
    </section>
  );
}
