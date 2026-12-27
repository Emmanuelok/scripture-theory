import PracticesHub from "@/components/PracticesHub";
import { PageHero } from "@/components/ui/Tile";
import { Page, ScriptureBand } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "Practices — Scripture Theory",
  description:
    "The old paths of the Christian life, explained plainly: fasting, examen, lament, forgiveness, listening prayer, the Lord's Supper at home, the family altar, a rule of life, and the Secret Place.",
};

export default function PracticesPage() {
  return (
    <Page>
      <PageHero
        eyebrow="Practices"
        title="The old paths of the faith,"
        titleAccent="made plain"
        intro="These are practices Christians have always needed, and most apps won't teach them: fasting, lament, examen, listening prayer, forgiveness, household worship, the Lord's Supper at home, the rule of life, the hymns, and the prisoners we are to remember. Nothing here is a gimmick. These practices are ancient, and they are for you."
        scripture={bible("Jeremiah 6:16 | Stand at … your souls")}
        scriptureRef="Jeremiah 6:16"
      />

      <div className="mt-10 md:mt-14">
        <PracticesHub />
      </div>

      <ScriptureBand text={<>"{bible("John 3:30")}"</>} reference="John 3:30">
        <p className="mx-auto max-w-xl text-sm leading-relaxed text-white/70">
          Christ is the life, and the practices are only the trellis on which He grows
          the vine.
        </p>
      </ScriptureBand>
    </Page>
  );
}
