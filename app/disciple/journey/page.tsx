import Link from "next/link";
import JourneyTracker from "@/components/JourneyTracker";
import DiscipleshipStations from "@/components/DiscipleshipStations";
import { PageHero } from "@/components/ui/Tile";
import { Page, ScriptureBand } from "@/components/ui/kit";

export const metadata = {
  title: "Discipleship Journey — Scripture Theory",
  description:
    "A private counter, kept on your device, for the souls you're praying for, witnessing to, and discipling. Track each person's stage, log what happens, and see the Kingdom multiply.",
};

export default function JourneyPage() {
  return (
    <Page width="narrow">
      <PageHero
        eyebrow="Private · on this device"
        title="Discipleship"
        titleAccent="Journey"
        intro="This is your private record of the souls you're praying for, witnessing to, and discipling. Add a name and log what happened today. Over time you can watch one person move from being prayed for to being baptized to discipling someone else, and that is how the Kingdom multiplies (2 Timothy 2:2)."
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
