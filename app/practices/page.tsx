import PracticesHub from "@/components/PracticesHub";
import { PageHero } from "@/components/ui/Tile";
import { Page, ScriptureBand } from "@/components/ui/kit";

export const metadata = {
  title: "Practices — Scripture Theory",
  description:
    "Every spiritual practice the believer needs — fasting, examen, lament, forgiveness, listening prayer, the Lord's Supper at home, family altar, rule of life, and the Secret Place. Old paths, made plain.",
};

export default function PracticesPage() {
  return (
    <Page>
      <PageHero
        eyebrow="Practices"
        title="Old paths."
        titleAccent="Made plain."
        intro="Every practice the Christian needs — and most apps refuse to teach. Fasting, lament, examen, listening prayer, forgiveness, household worship, the Lord's Supper at home, the rule of life, the hymns, and the prisoners we are to remember. None of it gimmicky. All of it ancient. All of it for you."
        scripture="Stand in the ways and see, and ask for the old paths, where the good way is, and walk in it; then you will find rest for your souls."
        scriptureRef="Jeremiah 6:16"
      />

      <div className="mt-10 md:mt-14">
        <PracticesHub />
      </div>

      <ScriptureBand text={<>"He must increase, but I must decrease."</>} reference="John 3:30">
        <p className="mx-auto max-w-xl text-sm leading-relaxed text-white/70">
          The practices are not the life. Christ is the life. They are the trellis on which He grows
          the vine.
        </p>
      </ScriptureBand>
    </Page>
  );
}
