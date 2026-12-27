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
  title: "Discipleship Journey — ScriptureID",
  description:
    "A private counter, kept on your device, for the souls you're praying for, witnessing to, and discipling. Track each person's stage, log what happens, and see the Kingdom multiply.",
};

export default function JourneyPage() {
  return (
    <Page width="narrow">
      <PageHero
        eyebrow="Private · on this device"
        title="Discipleship"
        titleAccent="Journey"
        intro="The people you are praying for and walking with, and where each one stands. Only you can see it."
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
