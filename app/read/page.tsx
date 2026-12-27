import Link from "next/link";
import ReadingPlanView from "@/components/ReadingPlan";
import { Glyph } from "@/components/ui/Glyph";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Reading plans — ScriptureID",
  description: "Plans for reading the Bible, such as John in 30 days, the Psalms or the whole Bible in a year.",
};

export default function ReadPage() {
  return (
    <Page width="prose">
      <PageHero
        title="Reading plans"
        intro="Choose a plan and read a little each day."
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
