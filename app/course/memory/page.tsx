import { PageHero } from "@/components/ui/Tile";
import { ScriptureBand } from "@/components/ui/kit";
import CourseShell from "@/components/course/CourseShell";
import CourseMemoryList from "@/components/course/CourseMemoryList";

export const metadata = {
  title: "Twelve verses — Foundations of the Faith — Scripture Theory",
  description:
    "Every memory verse from the twelve weeks of Foundations of the Faith. Hide them in your heart, one per week.",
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
          titleAccent="will plant in you."
          intro="One verse per week, anchoring its theme. Memorize them across the twelve weeks and you will have a small, lifelong toolkit — verses ready when fear or sin or grief comes knocking."
          scripture="Your word I have hidden in my heart, that I might not sin against you."
          scriptureRef="Psalm 119:11"
        />
      }
    >
      <CourseMemoryList />

      <ScriptureBand
        text="&ldquo;The grass withers, the flower fades, but the word of our God will stand forever.&rdquo;"
        reference="Isaiah 40:8"
      />
    </CourseShell>
  );
}
