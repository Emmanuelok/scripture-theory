import FastingView from "@/components/Fasting";
import PracticeShell from "@/components/practice/PracticeShell";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Fasting — ScriptureID",
  description: "A guide to fasting in the Bible, with a private tracker.",
};

export default function FastPage() {
  return (
    <PracticeShell
      title="Fasting"
      intro="Learn how to begin, choose a kind of fast and keep track of it on your device."
      scripture={bible("Matthew 6:17-18 | But when you fast || anoint your … is unseen")}
      scriptureRef="Matthew 6:17–18"
      facts={{
        shape: "Seven kinds of fast",
        time: "A meal to many days",
        restsOn: "Matthew 6:16–18",
        keeps: "Tracker on this device",
      }}
      begin="Start a fast"
      closing={{
        // The verse carries its own quotation marks.
        text: (
          <>{bible("Joel 2:12")}</>
        ),
        reference: "Joel 2:12",
      }}
    >
      <FastingView />
    </PracticeShell>
  );
}
