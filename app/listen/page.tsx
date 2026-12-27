import ListenView from "@/components/ListenView";
import PracticeShell from "@/components/practice/PracticeShell";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Listening prayer — ScriptureID",
  description: "Seven steps with Scripture and silence, to learn to listen to God.",
};

export default function ListenPage() {
  return (
    <PracticeShell
      title="Listening prayer"
      intro="Seven steps with Scripture and silence, to learn to listen to God."
      scripture={bible("1 Samuel 3:9 | Speak, LORD … is listening")}
      scriptureRef="1 Samuel 3:9"
      facts={{
        shape: "Seven steps",
        time: "Fifteen minutes",
        restsOn: "John 10:27",
        keeps: "On this device unless you sync",
      }}
      begin="Begin a listening prayer"
      closing={{
        text: bible("John 10:27"),
        reference: "John 10:27",
      }}
    >
      <ListenView />
    </PracticeShell>
  );
}
