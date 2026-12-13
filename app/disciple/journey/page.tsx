import Link from "next/link";
import JourneyTracker from "@/components/JourneyTracker";
import DiscipleshipStations from "@/components/DiscipleshipStations";
import { PageHero } from "@/components/ui/Tile";
import { Page, ScriptureBand } from "@/components/ui/kit";

export const metadata = {
  title: "Discipleship Journey — Scripture Theory",
  description:
    "A quiet, on-device counter for the souls you're praying for, witnessing to, and discipling. Track stages, log events, and see the Kingdom multiply.",
};

export default function JourneyPage() {
  return (
    <Page width="narrow">
      <PageHero
        eyebrow="Private · on this device"
        title="Discipleship"
        titleAccent="Journey."
        intro="Your private record of the souls you're praying for, witnessing to, and discipling. Add a name. Log what happened today. Watch one person move from praying-for to baptized to discipling someone else — and the Kingdom multiplies (2 Timothy 2:2)."
        actions={
          <Link href="/disciple" className="btn-ghost">
            <span aria-hidden>←</span> The Path
          </Link>
        }
      />

      <div className="mt-10">
        <DiscipleshipStations />
        <JourneyTracker />
      </div>

      <ScriptureBand
        text={<>&ldquo;The things which you have heard from me among many witnesses, commit to faithful men who will be able to teach others also.&rdquo;</>}
        reference="2 Timothy 2:2"
      />
    </Page>
  );
}
