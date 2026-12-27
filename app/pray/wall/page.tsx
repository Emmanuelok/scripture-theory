import PrayerWall from "@/components/PrayerWall";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Prayer Wall — ScriptureID",
  description:
    "A place where believers around the world pray for one another, with no direct messages and no chatter, only prayer. Post a request, anonymously if you wish, or carry someone else's prayer to the Father today.",
};

export default function PrayerWallPage() {
  return (
    <Page width="narrow">
      <PageHero
        eyebrow="Prayer Wall · ask for prayer, pray for others"
        title="Bear one another's"
        titleAccent="burdens."
        intro="Ask for prayer, or carry someone else's request to the Father. No chatter, no messages."
        scripture={bible("Galatians 6:2")}
        scriptureRef="Galatians 6:2"
      />

      <div className="mt-10">
        <PrayerWall />
      </div>
    </Page>
  );
}
