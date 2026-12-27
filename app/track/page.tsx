import TrackHub from "@/components/TrackHub";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Courses — ScriptureID",
  description: "Courses on the Christian faith, starting with Foundations of the Faith.",
};

export default function TrackPage() {
  return (
    <Page width="prose">
      <PageHero
        title="More courses"
        intro="Take these after Foundations, in any order."
        scripture={bible("1 Peter 2:2")}
        scriptureRef="1 Peter 2:2"
      />
      <div className="mt-10 md:mt-12">
        <TrackHub />
      </div>
    </Page>
  );
}
