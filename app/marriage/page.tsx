import MarriageView from "@/components/MarriageView";
import PracticeShell from "@/components/practice/PracticeShell";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Pray for your marriage — ScriptureID",
  description: "A short prayer for your marriage for each day of the week.",
};

export default function MarriagePage() {
  return (
    <PracticeShell
      title="Pray for your marriage"
      intro="There is a short prayer for each day of the week."
      scripture={bible("Mark 10:9")}
      scriptureRef="Mark 10:9"
      facts={{
        shape: "Seven daily themes",
        time: "Two minutes a day",
        restsOn: "Ephesians 5:21–33",
        keeps: "On this device unless you sync",
      }}
      begin="Pray today's prayer"
      closing={{
        text: bible("Ecclesiastes 4:12"),
        reference: "Ecclesiastes 4:12",
      }}
    >
      <MarriageView />
    </PracticeShell>
  );
}
