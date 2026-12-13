import ForgiveView from "@/components/Forgive";
import PracticeShell from "@/components/practice/PracticeShell";

export const metadata = {
  title: "Forgiveness — Scripture Theory",
  description:
    "A pastoral, biblical walk through forgiveness — someone else, yourself, or an offense toward God. Seven steps, drawn from the Gospels, the cross of Christ, and centuries of pastoral care.",
};

export default function ForgivePage() {
  return (
    <PracticeShell
      eyebrow="Practice · Seventy times seven"
      title="Lay down"
      titleAccent="the debt."
      intro="Jesus said to forgive seventy-seven times — and from the heart. He would not command what He does not also empower. This is a private walk. It does not minimize what was done. It hands the debt to the One who keeps the books."
      scripture="Be kind to one another, tenderhearted, forgiving one another, even as God in Christ forgave you."
      scriptureRef="Ephesians 4:32"
      facts={{
        shape: "Seven steps",
        time: "Unhurried",
        restsOn: "Matthew 18:21–35",
        keeps: "Only on this device",
      }}
      begin="Begin the walk"
      closing={{
        text: "bearing with one another, and forgiving each other, if any man has a complaint against any; even as Christ forgave you, so you also do.",
        reference: "Colossians 3:13",
      }}
    >
      <ForgiveView />
    </PracticeShell>
  );
}
