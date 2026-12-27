import ParentingView from "@/components/ParentingView";
import PracticeShell from "@/components/practice/PracticeShell";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Pray for your children — ScriptureID",
  description: "A prayer for your children for each day of the week. Add each child by name.",
};

export default function ParentingPage() {
  return (
    <PracticeShell
      title="Pray for your children"
      intro="There is a theme from Scripture for each day of the week. Add each child by name."
      scripture={bible("Proverbs 22:6")}
      scriptureRef="Proverbs 22:6"
      facts={{
        shape: "Seven daily themes",
        time: "Two minutes a day",
        restsOn: "Psalm 78:1–7",
        keeps: "On this device unless you sync",
      }}
      begin="Pray today's prayer"
      closing={{
        text: bible("3 John 1:4"),
        reference: "3 John 1:4",
      }}
    >
      <ParentingView />
    </PracticeShell>
  );
}
