import RuleOfLifeView from "@/components/RuleOfLifeView";
import RuleOfLifeDial from "@/components/RuleOfLifeDial";
import PracticeShell from "@/components/practice/PracticeShell";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Rule of life — ScriptureID",
  description: "Choose what you will do each day, week and month to stay close to Christ.",
};

export default function RulePage() {
  return (
    <PracticeShell
      width="wide"
      title="Rule of life"
      intro="Choose what you will do each day, week and month to stay close to Christ."
      scripture={bible("John 15:5")}
      scriptureRef="John 15:5"
      facts={{
        shape: "Daily · weekly · monthly",
        time: "Ten minutes to set up",
        restsOn: "John 15:1–11",
        keeps: "On this device unless you sync",
      }}
      begin="Open my rule"
      closing={{
        text: bible("John 15:4"),
        reference: "John 15:4",
      }}
    >
      <div className="space-y-10">
        <div className="reveal">
          <RuleOfLifeDial />
        </div>
        <RuleOfLifeView />
      </div>
    </PracticeShell>
  );
}
