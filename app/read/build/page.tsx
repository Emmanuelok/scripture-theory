import ReadingPlanBuilder from "@/components/ReadingPlanBuilder";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Build a reading plan — Scripture Theory",
  description:
    "Make your own Bible reading plan, such as a Lenten walk, a small-group study or a path through one of Paul's letters. Each plan is saved on this device.",
};

export default function ReadingPlanBuilderPage() {
  return (
    <Page width="prose">
      <PageHero
        eyebrow="Make your own"
        title="A plan you'll"
        titleAccent="actually keep."
        intro="It might be a Lenten walk through Mark, a summer in Paul's letters or a 30-day catechism for a new believer. Add one day and one reference at a time, and each plan is saved on this device."
        scripture="Lay these words of mine in your heart and in your soul."
        scriptureRef="Deuteronomy 11:18"
      />

      <div className="mt-10">
        <ReadingPlanBuilder />
      </div>
    </Page>
  );
}
