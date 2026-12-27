import OpenBible from "@/components/leave/OpenBible";
import { Page } from "@/components/ui/kit";
import { PageHero } from "@/components/ui/Tile";

export const metadata = { title: "Open the Bible You Were Given — ScriptureID", description: "Somebody left you a Bible with their words in the margins. Open it here." };

export default function OpenLeftBiblePage() {
  return (
    <Page width="wide">
      <PageHero title="Somebody left you" titleAccent="a Bible" intro="Choose the file, then type the words they told you." window="handed-down" back={{ href: "/leave", label: "The Bible I leave you" }} />
      <OpenBible />
    </Page>
  );
}
