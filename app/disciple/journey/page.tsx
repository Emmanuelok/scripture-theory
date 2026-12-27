import Link from "next/link";
import JourneyTracker from "@/components/JourneyTracker";
import DiscipleshipStations from "@/components/DiscipleshipStations";
import { PageHero } from "@/components/ui/Tile";
import { Page, ScriptureBand } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { nested, quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "People I'm praying for — ScriptureID",
  description: "A private list of the people you are praying for and discipling.",
};

export default function JourneyPage() {
  return (
    <Page width="narrow">
      <PageHero
        title="People you are discipling"
        intro="Keep a private list of the people you pray for and meet with. Only you can see it."
        actions={
          <Link href="/disciple" className="btn btn-outline">
            <span aria-hidden>←</span> The Path
          </Link>
        }
      />

      <div className="mt-10">
        <DiscipleshipStations />
        <JourneyTracker />
      </div>

      <ScriptureBand
        text={<>&ldquo;{nested(bible("2 Timothy 2:2"))}&rdquo;</>}
        reference="2 Timothy 2:2"
      />
    </Page>
  );
}
