import FamilyAltarView from "@/components/FamilyAltar";
import PracticeShell from "@/components/practice/PracticeShell";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Family devotions — ScriptureID",
  description: "Read, pray and talk together as a family for ten minutes a day.",
};

export default function FamilyPage() {
  return (
    <PracticeShell
      width="wide"
      title="Family devotions"
      intro="Read, pray and talk together for ten minutes. The theme changes each day of the week."
      scripture={bible("Deuteronomy 6:7")}
      scriptureRef="Deuteronomy 6:7"
      facts={{
        shape: "Seven simple steps",
        time: "Ten minutes",
        restsOn: "Deuteronomy 6:4–9",
        keeps: "Log on this device",
      }}
      begin="Gather for today"
      closing={{
        text: bible("Joshua 24:15 | As for … the LORD"),
        reference: "Joshua 24:15",
      }}
    >
      <FamilyAltarView />
    </PracticeShell>
  );
}
