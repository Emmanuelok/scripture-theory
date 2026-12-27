import LeaveBible from "@/components/leave/LeaveBible";
import { Page, ScriptureBand } from "@/components/ui/kit";
import { PageHero } from "@/components/ui/Tile";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Leave a Bible to someone — ScriptureID",
  description: "Write notes in a Bible for someone you love, then give it to them as one locked file.",
};

export default function LeavePage() {
  return (
    <Page width="wide">
      <PageHero title="Leave a Bible to someone" intro="Write notes in the margins for someone you love, then give them the whole Bible in one locked file." />
      <LeaveBible example={bible("Joshua 1:9 | Do not be afraid … wherever you go")} />
      <ScriptureBand text={<>&ldquo;{bible("2 Timothy 1:5 | I am reminded … Eunice")}.&rdquo;</>} reference="2 Timothy 1:5" />
    </Page>
  );
}
