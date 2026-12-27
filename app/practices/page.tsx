import PracticesHub from "@/components/PracticesHub";
import { PageHero } from "@/components/ui/Tile";
import { Page, ScriptureBand } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { nested, quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Practices — ScriptureID",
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
        intro="Old paths that still lead somewhere: fasting, lament, silence, forgiveness, a table at home."
        scripture={bible("Jeremiah 6:16 | Stand at … your souls")}
        scriptureRef="Jeremiah 6:16"
      />

      <div className="mt-10 md:mt-14">
        <PracticesHub />
      </div>

      <ScriptureBand text={<>&ldquo;{nested(bible("John 3:30"))}&rdquo;</>} reference="John 3:30">
        <p className="mx-auto max-w-xl text-sm leading-relaxed text-white/70">
          Christ is the life, and the practices are only the trellis on which He grows
          the vine.
        </p>
      </ScriptureBand>
    </Page>
  );
}
