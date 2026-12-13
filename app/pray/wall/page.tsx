import PrayerWall from "@/components/PrayerWall";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Prayer Wall — Scripture Theory",
  description:
    "Two-way intercession across the global Body. Post a request — anonymously if you wish — or carry someone else's prayer to the Father today. No DMs, no chatter; just one Body, lifting up one another.",
};

export default function PrayerWallPage() {
  return (
    <Page width="narrow">
      <PageHero
        eyebrow="One Body · two-way intercession"
        title="Bear one another's"
        titleAccent="burdens."
        intro="Somewhere in the world, a brother is dying. A sister can't sleep. A mother is praying for a son who won't come home. The Wall is a quiet place where one believer asks, and another carries it to the Father. No DMs. No chatter. Just one Body."
        scripture="Bear one another's burdens, and so fulfill the law of Christ."
        scriptureRef="Galatians 6:2"
      />

      <div className="mt-10">
        <PrayerWall />
      </div>
    </Page>
  );
}
