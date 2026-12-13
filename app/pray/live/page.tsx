import PrayLive from "@/components/PrayLive";
import { PageHero } from "@/components/ui/Tile";
import { Page, ScriptureBand } from "@/components/ui/kit";

export const metadata = {
  title: "Pray for the World · Live — Scripture Theory",
  description:
    "A live world map of the news Scripture asks believers to pray about, including war, persecution, leaders, the sick, the hungry and the displaced. Tap any point on the map to read the story and pray with Scripture that speaks to it.",
};

export default function LiveWorldPage() {
  return (
    <Page>
      <PageHero
        eyebrow="Pray for the world · live"
        title="Stand in the gap"
        titleAccent="as the news unfolds."
        intro="This live world map shows only what Scripture asks believers to pray about: war, persecuted believers, leaders, the sick, the hungry, the displaced, the trafficked, the peace of Jerusalem, and the advance of the Gospel. Tap any point to read the story and pray with the verses behind that prayer."
      />

      <div className="mt-10">
        <PrayLive />
      </div>

      <ScriptureBand
        text="“I urge that supplications, prayers, intercessions, and givings of thanks be made for all people, for kings and all who are in high places, that we may lead a tranquil and quiet life in all godliness and reverence.”"
        reference="1 Timothy 2:1–2"
      />

      <p className="mx-auto mt-8 max-w-xl text-center text-xs leading-relaxed text-ink-500">
        Stories are streamed from public news outlets (BBC, Al Jazeera, NPR, Reuters). We do not
        endorse any outlet. We only pick out the stories Scripture invites us to pray about and
        place each one on the map for intercession. Map data: Natural Earth (public domain).
      </p>
    </Page>
  );
}
