import ListenView from "@/components/ListenView";
import PracticeShell from "@/components/practice/PracticeShell";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "Listening Prayer — Scripture Theory",
  description:
    "How God speaks and how to listen: a 7-step listening prayer practice with Scripture, a silence timer, and a private journal, where what you hear is tested against the Word and the witness of the Body.",
};

export default function ListenPage() {
  return (
    <PracticeShell
      eyebrow="Practice · Hearing God"
      title={`"My sheep`}
      titleAccent={`hear My voice."`}
      intro="Most of us pray, but far fewer of us have learned to listen. Yet the whole Bible is the story of a God who speaks, and of His people learning to recognize the still small voice. There are seven steps here, with Scripture, silence, and the guardrails that keep this safe."
      scripture={bible("1 Samuel 3:9 | Speak, LORD … is listening")}
      scriptureRef="1 Samuel 3:9"
      facts={{
        shape: "Seven steps",
        time: "Fifteen minutes",
        restsOn: "John 10:27",
        keeps: "On this device unless you sync",
      }}
      begin="Begin a listening prayer"
      closing={{
        text: bible("John 10:27"),
        reference: "John 10:27",
      }}
    >
      <ListenView />
    </PracticeShell>
  );
}
