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
  description: "Hymns the Church has sung for centuries, with their words.",
};

export default function HymnsPage() {
  return (
    <Page width="wide">
      <PageHero
        title="Hymns"
        intro="Read and sing hymns by Luther, Wesley, Watts, Newton and others."
        scripture={bible("Ephesians 5:19")}
        scriptureRef="Ephesians 5:19"
      />

      <div className="mt-10">
        <HymnsView />
      </div>
    </Page>
  );
}
