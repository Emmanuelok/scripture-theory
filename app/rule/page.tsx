import RuleOfLifeView from "@/components/RuleOfLifeView";
import RuleOfLifeDial from "@/components/RuleOfLifeDial";
import PracticeShell from "@/components/practice/PracticeShell";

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
      scripture="I am the vine, you are the branches. He who abides in Me, and I in him, bears much fruit; for without Me you can do nothing."
      scriptureRef="John 15:5"
      facts={{
        shape: "Daily · weekly · monthly",
        time: "Ten minutes to set up",
        restsOn: "John 15:1–11",
        keeps: "On this device unless you sync",
      }}
      begin="Open my rule"
      closing={{
        text: "Remain in me, and I in you. As the branch can’t bear fruit by itself unless it remains in the vine, so neither can you, unless you remain in me.",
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
