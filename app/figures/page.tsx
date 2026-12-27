import FiguresGallery from "@/components/library/FiguresGallery";
import { FIGURES, FIGURE_GROUPS } from "@/components/library/figures";
import { PageHero } from "@/components/ui/Tile";
import { Page, ScriptureBand } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Diagrams — ScriptureID",
  description: "All the diagrams on ScriptureID, on one page.",
};

export default function FiguresPage() {
  return (
    <Page width="wide">
      <PageHero
        title="Bible diagrams"
        intro="These are all the interactive pictures on ScriptureID. Press one to open it."
      />

      <div className="mt-10">
        <FiguresGallery />
      </div>

      <ScriptureBand
        text={bible("Psalm 19:1")}
        reference="Psalm 19:1"
      />
    </Page>
  );
}
