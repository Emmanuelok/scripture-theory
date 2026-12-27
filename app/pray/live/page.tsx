import PrayLive from "@/components/PrayLive";
import { PageHero } from "@/components/ui/Tile";
import { Page, ScriptureBand } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Pray for the world — ScriptureID",
  description: "News from around the world, with a prayer for each situation.",
};

export default function LiveWorldPage() {
  return (
    <Page>
      <PageHero
        title="Pray for the world"
        intro="See what is happening in the world today, and pray for it. Tap any point on the map."
      />

      <div className="mt-10">
        <PrayLive />
      </div>

      <ScriptureBand
        text={`“${bible("1 Timothy 2:1-2 | I urge … and dignity")}”`}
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
