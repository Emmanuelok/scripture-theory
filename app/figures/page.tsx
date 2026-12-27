import FiguresGallery from "@/components/library/FiguresGallery";
import { FIGURES, FIGURE_GROUPS } from "@/components/library/figures";
import { PageHero } from "@/components/ui/Tile";
import { Page, ScriptureBand } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Visual diagrams — ScriptureID",
  description:
    "All the interactive diagrams from across the site, gathered on one page. They are visual maps of Scripture, doctrine, the Christian year, prayer, and practice, drawn to help the eye see what the text says.",
};

export default function FiguresPage() {
  return (
    <Page width="wide">
      <PageHero
        eyebrow={`${FIGURES.length} figures across ${FIGURE_GROUPS.length} groups`}
        title="Diagrams that help you"
        titleAccent="see what the text says"
        intro="Every interactive picture on ScriptureID. Press one to open it."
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
