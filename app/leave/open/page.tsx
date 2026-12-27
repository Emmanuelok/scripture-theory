import OpenBible from "@/components/leave/OpenBible";
import { Page } from "@/components/ui/kit";
import { PageHero } from "@/components/ui/Tile";

export const metadata = { title: "Open the Bible you were given — ScriptureID", description: "Open a Bible that someone left for you, with their notes in it." };

export default function OpenLeftBiblePage() {
  return (
    <Page width="wide">
      <PageHero title="Open the Bible you were given" intro="Choose the file, then type the words they told you." window="handed-down" back={{ href: "/leave", label: "Leave a Bible to someone" }} />
      <OpenBible />
    </Page>
  );
}
