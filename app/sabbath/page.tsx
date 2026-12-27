import SabbathView from "@/components/SabbathView";
import SabbathRhythm from "@/components/SabbathRhythm";
import PracticeShell from "@/components/practice/PracticeShell";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "Sabbath — Scripture Theory",
  description:
    "Plan a Sabbath you can actually keep: the day, when it starts and ends, what you'll stop and what you'll do instead. It's a way back to the joy of a commandment many of us have lost.",
};

export default function SabbathPage() {
  return (
    <PracticeShell
      eyebrow="Practice · Exodus 20:8"
      title="Stop for one day"
      titleAccent="in every seven."
      intro="Sabbath is the only one of the Ten Commandments that most Christians openly ignore, but it is also among the most life-giving. God built rest into creation (Gen 2:2–3), and Jesus is its Lord (Mark 2:28). This planner helps you make the day concrete: when it falls, what you'll stop and what you'll do instead."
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
