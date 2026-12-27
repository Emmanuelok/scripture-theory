import { PageHero, Tile } from "@/components/ui/Tile";
import { Glyph } from "@/components/ui/Glyph";
import { Page, ScriptureBand, Section } from "@/components/ui/kit";
import PathTracker from "@/components/PathTracker";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "The Path — ScriptureID",
  description: "Twelve stages of following Jesus, from first meeting Him to making disciples.",
};

const DISTINCTIVES = [
  {
    glyph: "compass" as const,
    title: "Measurable",
    sub: "Each stage is marked by something that really happened, such as a baptism.",
  },
  {
    glyph: "people" as const,
    title: "In person",
    sub: "Stages 3, 7, 8, 11, and 12 cannot be completed alone or online, because the Christian life is lived face to face.",
  },
  {
    glyph: "house" as const,
    title: "Local church first",
    sub: "Your own pastor confirms stages 3 and 7.",
  },
  {
    glyph: "wreath" as const,
    title: "Inter-denominational",
    sub: "Each stage includes practices from different Christian traditions.",
  },
];

export default function DisciplePage() {
  return (
    <Page>
      <PageHero
        title="The discipleship path"
        intro="Twelve stages from new faith to teaching others, each with Scripture and steps to take."
      />

      {/* Interactive tracker — current stage, progress, mark complete, notes */}
      <div className="mt-10 md:mt-14">
        <PathTracker />
      </div>

      <Tile
        size="wide"
        tone="dark"
        eyebrow="Your private record"
        title={
          <>
            Track the souls you&apos;re praying for{" "}
            <span className="text-[rgb(var(--gold-bright))]">and watch the Kingdom multiply.</span>
          </>
        }
        sub="Add a name and log what happened today. Over time you can see one person move from being prayed for to being baptized to discipling someone else (2 Timothy 2:2). It is kept on your device. It goes to your other devices only if you choose it for sync, and it is locked first, so we can't read it."
        glyph={<Glyph id="people" size={120} />}
        href="/disciple/journey"
        className="mt-14"
      />

      <Section
        eyebrow="About The Path"
        title="How The Path is different"
      >
        <ul className="grid gap-3 sm:grid-cols-2 md:gap-4">
          {DISTINCTIVES.map((d) => (
            <li key={d.title}>
              <Tile title={d.title} sub={d.sub} glyph={<Glyph id={d.glyph} size={48} />} />
            </li>
          ))}
        </ul>
      </Section>

      <Tile
        size="wide"
        tone="flame"
        eyebrow="One Body"
        title="Find a local church near you"
        sub="You need a local church to finish The Path. Answer three short questions to see churches near you."
        glyph={<Glyph id="house" size={120} />}
        href="/connect"
        className="mt-14"
      />

      <ScriptureBand
        text={`“${bible("2 Timothy 2:2")}”`}
        reference="2 Timothy 2:2"
      />
    </Page>
  );
}
