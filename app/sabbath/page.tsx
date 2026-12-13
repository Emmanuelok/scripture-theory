import SabbathView from "@/components/SabbathView";
import SabbathRhythm from "@/components/SabbathRhythm";
import PracticeShell from "@/components/practice/PracticeShell";

export const metadata = {
  title: "Sabbath — Scripture Theory",
  description:
    "Plan a real, doable Sabbath — the day, the start, the end, what you'll stop, what you'll do instead. The lost commandment, returned to its rightful joy.",
};

export default function SabbathPage() {
  return (
    <PracticeShell
      eyebrow="Practice · Exodus 20:8"
      title="One day in seven,"
      titleAccent="stop."
      intro="Sabbath is the only one of the Ten Commandments most Christians openly ignore. It is also among the most life-giving. God built rest into creation (Gen 2:2–3). Jesus is its Lord (Mark 2:28). This planner makes the day concrete: when, what to stop, what to do instead."
      scripture="Remember the Sabbath day, to keep it holy."
      scriptureRef="Exodus 20:8"
      facts={{
        shape: "One day in seven",
        time: "Twenty-four hours",
        restsOn: "Exodus 20:8–11",
        keeps: "Plan on this device",
      }}
      begin="Plan my Sabbath"
      closing={{
        text: "There remains therefore a Sabbath rest for the people of God.",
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
