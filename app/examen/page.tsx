import ExamenView from "@/components/Examen";
import ExamenFlow from "@/components/ExamenFlow";
import PracticeShell from "@/components/practice/PracticeShell";

export const metadata = {
  title: "Examen — Scripture Theory",
  description:
    "A five-minute evening reflection in which you give thanks, notice, repent, and ask. It is an old practice, long neglected, that any believer can take up.",
};

export default function ExamenPage() {
  return (
    <PracticeShell
      eyebrow="Practice · Five minutes · Examen"
      title="End the day"
      titleAccent="with Him."
      intro="It takes five minutes and four questions. Each day is a letter from God, and most days we never open it. For centuries saints have closed the day this way, with thanksgiving, noticing, repentance, and asking. Anything you save stays on your device unless you choose your examens for sync."
      scripture="Search me, O God, and know my heart; try me, and know my anxieties; and see if there is any wicked way in me, and lead me in the way everlasting."
      scriptureRef="Psalm 139:23–24"
      facts={{
        shape: "Four questions",
        time: "Five minutes",
        restsOn: "Psalm 139:23–24",
        keeps: "On this device unless you sync",
      }}
      begin="Begin tonight's examen"
      closing={{
        text: (
          <>
            &ldquo;It is because of Yahweh’s loving kindnesses that we are not consumed, because his
            compassion doesn’t fail. They are new every morning. Great is your faithfulness.&rdquo;
          </>
        ),
        reference: "Lamentations 3:22–23",
      }}
    >
      <ExamenView>
        <div className="reveal">
          <ExamenFlow />
        </div>
      </ExamenView>
    </PracticeShell>
  );
}
