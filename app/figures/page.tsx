import FiguresGallery from "@/components/library/FiguresGallery";
import { FIGURES, FIGURE_GROUPS } from "@/components/library/figures";
import { PageHero } from "@/components/ui/Tile";
import { Page, ScriptureBand } from "@/components/ui/kit";

export const metadata = {
  title: "Visual diagrams — Scripture Theory",
  description:
    "Every interactive diagram across the site, in one place. Visual maps of Scripture, doctrine, the Christian year, prayer, and practice — geometry that helps the eye see what the text says.",
};

export default function FiguresPage() {
  return (
    <Page width="wide">
      <PageHero
        eyebrow={`${FIGURES.length} figures across ${FIGURE_GROUPS.length} groups`}
        title="Visual"
        titleAccent="diagrams."
        intro={
          <>
            Every interactive diagram across the site, gathered in one place — visual maps of
            Scripture, doctrine, the Christian year, prayer, and practice. Geometry doing theology:
            the Cross at the centre of history, fruit as one plant with nine facets, the
            believer&apos;s calling narrowing from &ldquo;made on purpose&rdquo; to
            &ldquo;sent.&rdquo; Tap any tile to open the diagram on its home page.
          </>
        }
      />

      <div className="mt-10">
        <FiguresGallery />
      </div>

      <ScriptureBand
        text="The heavens declare the glory of God, and the firmament shows His handiwork."
        reference="Psalm 19:1"
      />
    </Page>
  );
}
