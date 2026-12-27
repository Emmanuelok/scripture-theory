import FastingView from "@/components/Fasting";
import PracticeShell from "@/components/practice/PracticeShell";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "Fasting — Scripture Theory",
  description:
    "A biblical guide to fasting, covering full, partial, Daniel, sundown, and media fasts, with a private fast tracker, Scripture, a prayer liturgy, and pastoral cautions. Jesus said 'when you fast.'",
};

export default function FastPage() {
  return (
    <PracticeShell
      eyebrow="Practice · Matthew 6:16"
      title={`Jesus said “when you fast,”`}
      titleAccent={`not “if you fast.”`}
      intro="Fasting is an old, normal, and joyful weapon that the Western church has lost. Here you'll learn how to begin, which kind of fast to choose, and what Scripture says. There is also a tracker, kept on your device and synced to your account only if you choose."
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
