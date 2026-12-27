import MarriageView from "@/components/MarriageView";
import PracticeShell from "@/components/practice/PracticeShell";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "Marriage Prayer Rhythm — Scripture Theory",
  description:
    "Daily prayer for your marriage, with a theme for each day of the week (Christ-center, words, repentance, service, joy, Sabbath, worship), Scripture, prayer, and weekly intentions before the Lord.",
};

export default function MarriagePage() {
  return (
    <PracticeShell
      eyebrow="Practice · Ephesians 5:32"
      title="Pray for your marriage"
      titleAccent="every day."
      intro="Marriage is a picture of Christ and the Church, not a contract to survive. Here are seven short prayers, one for each day of the week, along with intentions you commit to before the Lord."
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
