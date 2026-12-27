import { PageHero } from "@/components/ui/Tile";
import { ScriptureBand } from "@/components/ui/kit";
import CourseShell from "@/components/course/CourseShell";
import CourseMemoryList from "@/components/course/CourseMemoryList";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "Twelve verses — Foundations of the Faith — Scripture Theory",
  description:
    "All the memory verses from the twelve weeks of Foundations of the Faith, one for each week, to hide in your heart.",
};

export default function CourseMemoryPage() {
  return (
    <CourseShell
      courseId="foundations"
      variant="course"
      current="memory"
      width="prose"
      header={
        <PageHero
          eyebrow="Twelve verses to hide in your heart"
          title="What the course"
          titleAccent="will plant in you"
          intro="Each week has one verse that anchors its theme. Memorize them over the twelve weeks and you will have a small, lifelong toolkit of verses, ready for when fear or sin or grief comes knocking."
          scripture={bible("Psalm 119:11")}
          scriptureRef="Psalm 119:11"
        />
      }
    >
      <CourseMemoryList />

      <ScriptureBand
        text={`“${bible("Isaiah 40:8")}”`}
        reference="Isaiah 40:8"
      />
    </CourseShell>
  );
}
