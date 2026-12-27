import PastorDashboardLive from "@/components/PastorDashboardLive";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Pastor dashboard — ScriptureID",
  description:
    "A small, sober dashboard that hands you the names of newcomers in your city, and never the other way around, so you can reply in your own voice and in your own time. We're here to support your work, not to oversee it.",
};

export default function PastorDashboardPage() {
  return (
    <Page width="wide">
      <PageHero
        eyebrow="For pastors"
        title="Welcome,"
        titleAccent="pastor."
        intro="Newcomers who asked to meet a pastor in your city. Reply in your own voice, in your own time."
        scripture={bible("1 Peter 5:2-3 | Be shepherds … among you || eagerness || but being … the flock")}
        scriptureRef="1 Peter 5:2–3"
      />

      <div className="mx-auto mt-12 max-w-4xl">
        <PastorDashboardLive />
      </div>
    </Page>
  );
}
