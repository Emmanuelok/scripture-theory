import HymnsView from "@/components/HymnsView";
import { hymns } from "@/data/hymns";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Hymns — ScriptureID",
  description:
    "A library of hymns the Church has sung for centuries, from Luther and Wesley to Watts, Spafford, and the African-American spirituals, for you to sing and pray and then hand down.",
};

export default function HymnsPage() {
  return (
    <Page width="wide">
      <PageHero
        eyebrow={`${hymns.length} hymns`}
        title="The songs the Church"
        titleAccent="has sung for centuries"
        intro="Luther, Wesley, Watts, Newton and the spirituals. Sing them, pray them, hand them down."
        scripture={bible("Ephesians 5:19")}
        scriptureRef="Ephesians 5:19"
      />

      <div className="mt-10">
        <HymnsView />
      </div>
    </Page>
  );
}
