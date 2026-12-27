import LeaveBible from "@/components/leave/LeaveBible";
import { Page, ScriptureBand } from "@/components/ui/kit";
import { PageHero } from "@/components/ui/Tile";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "The Bible I Leave You — ScriptureID",
  description: "Write in the margins to someone you love, in your own hand and your own voice. Then give them the whole marked Bible in one locked file.",
};

export default function LeavePage() {
  return (
    <Page width="wide">
      <PageHero title="The Bible" titleAccent="I leave you" intro="Write in the margins to someone you love. Then give them the whole Bible, with every word you wrote, in one locked file." />
      <LeaveBible example={bible("Joshua 1:9 | Do not be afraid … wherever you go")} />
      <ScriptureBand text={<>&ldquo;{bible("2 Timothy 1:5 | I am reminded … Eunice")}.&rdquo;</>} reference="2 Timothy 1:5" />
    </Page>
  );
}
