import RuleOfLifeView from "@/components/RuleOfLifeView";
import RuleOfLifeDial from "@/components/RuleOfLifeDial";
import PracticeShell from "@/components/practice/PracticeShell";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "Rule of Life — Scripture Theory",
  description:
    "A trellis for your life with Jesus, made of a few small, faithful disciplines kept daily, weekly, and monthly. Choose a sample rule or build your own; either way it stays on your device unless you turn on sync.",
};

export default function RulePage() {
  return (
    <PracticeShell
      width="wide"
      eyebrow="Practice · John 15 · Rule of Life"
      title="A trellis"
      titleAccent="for the vine"
      intro="Christians have always lived by some kind of pattern, such as daily Scripture, weekly worship, or an annual fast. Without one we drift, but with one we have a small structure on which Christ can grow our life. Choose less rather than more, and remember that Christ is the life and the rule is not."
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
