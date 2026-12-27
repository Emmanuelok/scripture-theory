import { PageHero, Tile } from "@/components/ui/Tile";
import { Glyph } from "@/components/ui/Glyph";
import { Page, ScriptureBand, Section } from "@/components/ui/kit";
import PathTracker from "@/components/PathTracker";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "The Path — Scripture Theory",
  description:
    "A 12-stage path of discipleship, from a first encounter with JESUS to mature disciples who make disciples. It is measurable, scriptural, and deliberately tied to the local church, and you can track your walk one stage at a time.",
};

const DISTINCTIVES = [
  {
    glyph: "compass" as const,
    title: "Measurable",
    sub: "Each stage is marked by something you can observe, rather than a quiz score or a streak. Did the baptism happen? Did the conversation happen?",
  },
  {
    glyph: "people" as const,
    title: "Embodied",
    sub: "Stages 3, 7, 8, 11, and 12 cannot be completed alone or online, because the Christian life is lived face to face.",
  },
  {
    glyph: "house" as const,
    title: "Local-church first",
    sub: "A real pastor confirms stages 3 and 7. We never do, because the platform exists under the local body, not over it.",
  },
  {
    glyph: "wreath" as const,
    title: "Inter-denominational",
    sub: "Each stage offers expressions from several faithful traditions. The Lord is one, and His Body is wider than any tribe.",
  },
];

export default function DisciplePage() {
  return (
    <Page>
      <PageHero
        eyebrow="The Path"
        title="A path of discipleship"
        titleAccent="in twelve stages"
        intro="Most apps deliver content, but disciples need a path. Pastors say discipleship is a priority, yet many churches have no deliberate plan for it. The Path closes that gap with measurable, scriptural steps, and it is set up on purpose to hand each disciple off to a local pastor rather than keep them in our app."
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
        eyebrow="It is Christ who finishes a disciple, not an app"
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
        title="Find a faithful local church near you."
        sub="The Path cannot be finished without a local pastor's hand. Answer three short questions and we'll show you real congregations nearby, wherever you are in the world. They come from OpenStreetMap and are never made up."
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
