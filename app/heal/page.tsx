import HealingView from "@/components/HealingView";
import PracticeShell from "@/components/practice/PracticeShell";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Healing prayer — ScriptureID",
  description: "Pray for the sick the way James 5 teaches, and keep a private list of people to pray for.",
};

export default function HealPage() {
  return (
    <PracticeShell
      title="Healing prayer"
      intro="Pray for someone who is sick, the way James 5 teaches."
      scripture={bible("Psalm 107:20")}
      scriptureRef="Psalm 107:20"
      facts={{
        shape: "Three steps",
        time: "As long as you need",
        restsOn: "James 5:14–16",
        keeps: "On this device unless you sync",
      }}
      begin="Add someone to pray for"
      closing={{
        text: bible("James 5:16"),
        reference: "James 5:16",
      }}
    >
      <HealingView />
    </PracticeShell>
  );
}
