import Bedside from "@/components/bedside/Bedside";
import { Page, ScriptureBand } from "@/components/ui/kit";
import { PageHero } from "@/components/ui/Tile";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Bedside — ScriptureID",
  description: "Psalms and prayers for a family sitting with someone who is dying, or whose memory is fading.",
};

export default function BedsidePage() {
  return (
    <Page width="wide">
      <PageHero title="Bedside" intro="Read Scripture and prayers aloud to someone who is ill or dying, one line at a time." />
      <Bedside />
      <ScriptureBand text={<>&ldquo;{bible("Isaiah 46:4 | Even to your … I will carry you ~")}.&rdquo;</>} reference="Isaiah 46:4" />
    </Page>
  );
}
