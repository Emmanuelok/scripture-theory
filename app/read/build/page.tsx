import ReadingPlanBuilder from "@/components/ReadingPlanBuilder";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Build a reading plan — ScriptureID",
  description: "Choose the books and a pace, and make your own Bible reading plan.",
};

export default function ReadingPlanBuilderPage() {
  return (
    <Page width="prose">
      <PageHero
        title="Make a reading plan"
        intro="Choose the passages and the days you want."
        scripture={bible("Deuteronomy 11:18 | Fix these … and minds")}
        scriptureRef="Deuteronomy 11:18"
      />

      <div className="mt-10">
        <ReadingPlanBuilder />
      </div>
    </Page>
  );
}
