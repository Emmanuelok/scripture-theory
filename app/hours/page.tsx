import HoursView from "@/components/HoursView";
import HoursClock from "@/components/HoursClock";
import PracticeShell from "@/components/practice/PracticeShell";

export const metadata = {
  title: "The Daily Office — Scripture Theory",
  description:
    "Four short prayer offices (Morning, Midday, Evening, Night) drawn from the oldest Christian practice — Scripture, psalms, canticles, prayer, blessing. Five minutes apiece. For every believer.",
};

export default function HoursPage() {
  return (
    <PracticeShell
      eyebrow="Psalm 119:164 · Practice"
      title="Four short prayers"
      titleAccent="across the day."
      intro="Christians have prayed at fixed hours for two millennia — morning, noon, evening, and bedtime. Most modern believers were never shown this room. Here it is. Each office is built of Scripture and can be prayed in five minutes."
      scripture="Evening and morning and at noon I will pray, and cry aloud, and He shall hear my voice."
      scriptureRef="Psalm 55:17"
      facts={{
        shape: "Four offices",
        time: "Five minutes each",
        restsOn: "Psalm 119:164",
        keeps: "Nothing is recorded",
      }}
      begin="Pray the office for this hour"
      closing={{
        text: "Seven times a day, I praise you, because of your righteous ordinances.",
        reference: "Psalm 119:164",
      }}
    >
      <div className="space-y-10">
        <div className="reveal">
          <HoursClock />
        </div>
        <HoursView />
      </div>
    </PracticeShell>
  );
}
