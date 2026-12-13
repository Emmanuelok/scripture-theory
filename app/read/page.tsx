import Link from "next/link";
import ReadingPlanView from "@/components/ReadingPlan";
import { Glyph } from "@/components/ui/Glyph";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Read the Word — Scripture Theory",
  description:
    "Simple plans for reading Scripture each day, without the noise. Begin with John in 30 days, the Psalms in 30 days, the New Testament in 90 days or the whole Bible in a year, on a schedule if you like, or build your own.",
};

export default function ReadPage() {
  return (
    <Page width="prose">
      <PageHero
        eyebrow="Read the Word"
        title="Spend a little time each day with Jesus and His Word."
        intro="We have not added a feed, a streak system, or a celebrity. We have opened the Scriptures and picked a few short plans, and we're asking you to come back tomorrow. Jesus will meet you in His Word."
        actions={
          <Link href="/read/build" className="btn btn-outline">
            <Glyph id="pen" size={16} />
            Build your own plan
          </Link>
        }
      />

      <div className="mt-10">
        <ReadingPlanView />
      </div>
    </Page>
  );
}
