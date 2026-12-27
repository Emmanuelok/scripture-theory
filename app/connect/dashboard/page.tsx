import PastorDashboardLive from "@/components/PastorDashboardLive";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Pastor dashboard — ScriptureID",
  description: "See the newcomers who asked to meet you, and reply to them.",
};

export default function PastorDashboardPage() {
  return (
    <Page width="wide">
      <PageHero
        title="Pastor's desk"
        intro="These newcomers asked to meet a pastor in your city."
        scripture={bible("1 Peter 5:2-3 | Be shepherds … among you || eagerness || but being … the flock")}
        scriptureRef="1 Peter 5:2–3"
      />

      <div className="mx-auto mt-12 max-w-4xl">
        <PastorDashboardLive />
      </div>
    </Page>
  );
}
