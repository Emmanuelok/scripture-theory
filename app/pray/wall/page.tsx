import PrayerWall from "@/components/PrayerWall";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Prayer Wall — ScriptureID",
  description: "Ask for prayer, and pray for others.",
};

export default function PrayerWallPage() {
  return (
    <Page width="narrow">
      <PageHero
        title="Prayer wall"
        intro="Ask for prayer, or pray for someone else."
        scripture={bible("Galatians 6:2")}
        scriptureRef="Galatians 6:2"
      />

      <div className="mt-10">
        <PrayerWall />
      </div>
    </Page>
  );
}
