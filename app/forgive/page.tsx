import ForgiveView from "@/components/Forgive";
import PracticeShell from "@/components/practice/PracticeShell";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Forgiveness — ScriptureID",
  description: "Seven steps to forgive someone who hurt you, to forgive yourself, or to bring your anger to God.",
};

export default function ForgivePage() {
  return (
    <PracticeShell
      title="Forgiveness"
      intro="Seven steps to forgive someone who hurt you. It is private, and it never says that what they did was small."
      scripture={bible("Ephesians 4:32")}
      scriptureRef="Ephesians 4:32"
      facts={{
        shape: "Seven steps",
        time: "Unhurried",
        restsOn: "Matthew 18:21–35",
        keeps: "On this device unless you sync",
      }}
      begin="Begin the walk"
      closing={{
        text: bible("Colossians 3:13"),
        reference: "Colossians 3:13",
      }}
    >
      <ForgiveView />
    </PracticeShell>
  );
}
