import LamentView from "@/components/Lament";
import PracticeShell from "@/components/practice/PracticeShell";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Lament — ScriptureID",
  description: "Five steps to bring your grief to God in prayer. Nothing you write is saved.",
};

export default function LamentPage() {
  return (
    <PracticeShell
      title="Lament"
      intro="Five steps to bring your grief to God in prayer. Nothing you write is saved."
      scripture={bible("Psalm 56:8")}
      scriptureRef="Psalm 56:8"
      facts={{
        shape: "Five movements",
        time: "Unhurried",
        restsOn: "Psalm 13",
        keeps: "Nothing is saved",
      }}
      begin="Begin the lament"
      closing={{
        text: bible("Psalm 34:18"),
        reference: "Psalm 34:18",
      }}
    >
      <LamentView />
    </PracticeShell>
  );
}
