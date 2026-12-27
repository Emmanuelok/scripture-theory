import SermonNotesView from "@/components/SermonNotes";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "My sermon notes — ScriptureID",
  description: "Take notes on what your pastor preaches.",
};

export default function SermonsPage() {
  return (
    <Page width="wide">
      <PageHero
        title="Sermon notes"
        intro="Write notes during the sermon and come back to them in the week."
        scripture={bible("Acts 17:11")}
        scriptureRef="Acts 17:11"
      />
      <div className="mt-10">
        <SermonNotesView />
      </div>
    </Page>
  );
}
