import HoursView from "@/components/HoursView";
import HoursClock from "@/components/HoursClock";
import PracticeShell from "@/components/practice/PracticeShell";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Daily prayer — ScriptureID",
  description: "Morning, midday, evening and night prayer, with psalms and readings that change every day.",
};

export default function HoursPage() {
  return (
    <PracticeShell
      title="Daily prayer"
      intro="Pray in the morning, at midday, in the evening and at night. The psalms and readings change every day."
      scripture={bible("Psalm 55:17")}
      scriptureRef="Psalm 55:17"
      facts={{
        shape: "Four prayers a day",
        time: "3, 8 or 15 minutes",
        restsOn: "Psalm 119:164",
        keeps: "Nothing is recorded",
      }}
      begin="Pray now"
      width="wide"
      closing={{
        text: bible("Psalm 119:164"),
        reference: "Psalm 119:164",
      }}
    >
      <div className="space-y-10">
        <HoursView />
        <HoursClock />
      </div>
    </PracticeShell>
  );
}
