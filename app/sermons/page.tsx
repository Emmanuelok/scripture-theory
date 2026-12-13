import SermonNotesView from "@/components/SermonNotes";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Sermon Notes — Scripture Theory",
  description:
    "Catch the Word you hear preached on Sunday: the passage, the big idea, the outline, the application and a prayer. Cross-references link into the Bible reader, and your notes are kept on your device (and in your account, if you turn on sync).",
};

export default function SermonsPage() {
  return (
    <Page width="wide">
      <PageHero
        eyebrow="Sermon Notes"
        title="Don't lose Sunday's sermon"
        titleAccent="by Wednesday."
        intro="The preached Word fades within hours unless you catch it. Write it down here, with the passage, big idea, outline, application and prayer. Then come back to it through the week and let it shape Tuesday's choices as well as Sunday's feelings."
        scripture="These were more fair-minded than those in Thessalonica, in that they received the word with all readiness, and searched the Scriptures daily to find out whether these things were so."
        scriptureRef="Acts 17:11"
      />
      <div className="mt-10">
        <SermonNotesView />
      </div>
    </Page>
  );
}
