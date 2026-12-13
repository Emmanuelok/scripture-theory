import PastorDashboardLive from "@/components/PastorDashboardLive";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Pastor dashboard — Scripture Theory",
  description:
    "A small, sober dashboard. We hand you the names of newcomers in your city — never the reverse. Reply in your voice, in your week. We exist under your work, not over it.",
};

export default function PastorDashboardPage() {
  return (
    <Page width="wide">
      <PageHero
        eyebrow="For pastors"
        title="Welcome,"
        titleAccent="pastor."
        intro="A small, sober dashboard. We hand you the names of newcomers who asked to meet a pastor in your city. Reply in your voice, in your week. Mark each one when you've reached out — we don't badger you, we don't badger them."
        scripture="Shepherd the flock of God that is among you… eagerly… being examples to the flock."
        scriptureRef="1 Peter 5:2–3"
      />

      <div className="mx-auto mt-12 max-w-4xl">
        <PastorDashboardLive />
      </div>
    </Page>
  );
}
