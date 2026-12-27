import CohortHub from "@/components/CohortHub";
import { PageHero } from "@/components/ui/Tile";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "Cohorts — Scripture Theory",
  description:
    "Walk through Foundations of the Faith over twelve weeks in a group of five to eight believers who share one prayer thread. Create a cohort or join one with a code.",
};

export default function CohortPage() {
  return (
    <section className="mx-auto max-w-4xl px-5 pt-12 pb-24">
      <PageHero
        eyebrow="Cohorts"
        title="Take the course"
        titleAccent="with a small group."
        intro="Foundations of the Faith was written for five to eight believers to take together. Create a cohort, share the code, and walk the twelve weeks with people you love. Each week's progress is posted to the group, and a shared prayer thread helps you carry each other."
        scripture={bible("Ecclesiastes 4:9")}
        scriptureRef="Ecclesiastes 4:9"
      />
      <div className="mt-10">
        <CohortHub />
      </div>
    </section>
  );
}
