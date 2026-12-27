import ParentingView from "@/components/ParentingView";
import PracticeShell from "@/components/practice/PracticeShell";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "Parenting Prayer Rhythm — Scripture Theory",
  description:
    "A daily prayer guide for parents, with a theme for each day of the week (their hearts, my example, friends, salvation, weariness, calling, faith handed on), Scripture, a prayer, and a list of your children by name.",
};

export default function ParentingPage() {
  return (
    <PracticeShell
      eyebrow="Practice · Psalm 78:4"
      title="Pray for your children"
      titleAccent="by name."
      intro="Of all you will do for your children, your prayers will matter most and be seen least. There is a theme from Scripture for each day of the week, with space to add each child by name and today's focus."
      scripture={bible("Proverbs 22:6")}
      scriptureRef="Proverbs 22:6"
      facts={{
        shape: "Seven daily themes",
        time: "Two minutes a day",
        restsOn: "Psalm 78:1–7",
        keeps: "On this device unless you sync",
      }}
      begin="Pray today's prayer"
      closing={{
        text: bible("3 John 1:4"),
        reference: "3 John 1:4",
      }}
    >
      <ParentingView />
    </PracticeShell>
  );
}
