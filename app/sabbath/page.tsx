import SabbathView from "@/components/SabbathView";
import SabbathRhythm from "@/components/SabbathRhythm";
import PracticeShell from "@/components/practice/PracticeShell";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Sabbath — ScriptureID",
  description: "Plan one day of rest each week.",
};

export default function SabbathPage() {
  return (
    <PracticeShell
      title="Sabbath"
      intro="Plan one day of rest each week. Choose when it is, what you will stop and what you will do."
      scripture={bible("Exodus 20:8")}
      scriptureRef="Exodus 20:8"
      facts={{
        shape: "One day in seven",
        time: "Twenty-four hours",
        restsOn: "Exodus 20:8–11",
        keeps: "Plan on this device",
      }}
      begin="Plan my Sabbath"
      closing={{
        text: bible("Hebrews 4:9"),
        reference: "Hebrews 4:9",
      }}
    >
      <div className="space-y-10">
        <div className="reveal">
          <SabbathRhythm />
        </div>
        <SabbathView />
      </div>
    </PracticeShell>
  );
}
