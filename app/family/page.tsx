import FamilyAltarView from "@/components/FamilyAltar";
import PracticeShell from "@/components/practice/PracticeShell";

export const metadata = {
  title: "Family Altar — Scripture Theory",
  description:
    "A daily household devotional in seven steps — by age group, in ten minutes. Seven pillars, one a day, with fresh scripture, prayer, question, and activity that rotate week by week. The lost rhythm of Christian families, rebuilt for parents, spouses, and roommates.",
};

export default function FamilyPage() {
  return (
    <PracticeShell
      width="wide"
      eyebrow="Daily devotional · Deuteronomy 6:7"
      title="Bring the Word"
      titleAccent="home."
      intro="Ten minutes a day. Seven pillars across the week — Gather, Creation, Christ, Listening, Cross, One Another, Sabbath — with fresh scripture, prayer, question, and activity that rotate so the food stays new. The home was always meant to be the first sanctuary. Start tonight."
      scripture="You shall teach them diligently to your children, and shall talk of them when you sit in your house, when you walk by the way, when you lie down, and when you rise up."
      scriptureRef="Deuteronomy 6:7"
      facts={{
        shape: "Seven simple steps",
        time: "Ten minutes",
        restsOn: "Deuteronomy 6:4–9",
        keeps: "A quiet log, this device",
      }}
      begin="Gather for today"
      closing={{
        text: "… as for me and my house, we will serve Yahweh.",
        reference: "Joshua 24:15",
      }}
    >
      <FamilyAltarView />
    </PracticeShell>
  );
}
