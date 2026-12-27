import Link from "next/link";
import { sharePrompts } from "@/data/testimonies";
import { PageHero, Tile } from "@/components/ui/Tile";
import { Page, ScriptureBand } from "@/components/ui/kit";
import { Glyph } from "@/components/ui/Glyph";
import WitnessCircles from "@/components/WitnessCircles";
import TestimoniesWall from "@/components/TestimoniesWall";
import FigureBoundary from "@/components/figure-utils/FigureBoundary";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Witness — Scripture Theory",
  description:
    "Read testimonies of Jesus from believers around the world, and learn how to tell your own story and share the Gospel with one person this week.",
};

export default function WitnessPage() {
  return (
    <Page width="wide">
      <PageHero
        eyebrow="Witness"
        title="He is alive, and people around the world"
        titleAccent="are telling their stories."
        intro="The same Jesus is meeting people in jails, kitchens, classrooms, and capital cities. We gather their testimonies to lift up the Lord who is in them, rather than to celebrate the stories themselves."
        scripture={bible("Revelation 12:11 | They have … their testimony")}
        scriptureRef="Revelation 12:11"
        actions={
          <>
            <Link href="/witness/share" className="btn btn-primary">
              Share your testimony <span aria-hidden>→</span>
            </Link>
            <a href="#share-the-gospel" className="btn btn-outline">
              How to tell one person <span aria-hidden>↓</span>
            </a>
          </>
        }
      />

      <div className="mt-12">
        <FigureBoundary label="Acts 1:8 Circles">
          <WitnessCircles />
        </FigureBoundary>
      </div>

      {/* Real testimonies, fetched from the database */}
      <FigureBoundary label="Testimonies">
        <TestimoniesWall />
      </FigureBoundary>

      {/* Tell one person */}
      <section id="share-the-gospel" className="mt-20 scroll-mt-24 md:mt-24">
        <div className="eyebrow flex items-center gap-2.5">
          <span aria-hidden className="h-px w-7 bg-flame-500/70" />
          Tell one person
        </div>
        <h2 className="display mt-4 text-balance">
          You don&apos;t need to be a preacher,
          <br />
          <span className="gradient-text">just an honest friend.</span>
        </h2>
        <p className="lede mt-6">
          Most people come to Jesus through one ordinary friend who told them the truth gently and
          stayed close. Here are six simple steps to help you become that friend this week.
        </p>

        <ol className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {sharePrompts.map((p, i) => (
            <li key={p.title}>
              <Tile
                eyebrow={`Step ${String(i + 1).padStart(2, "0")}`}
                title={p.title}
                sub={p.body}
                glyph={<Glyph id={STEP_GLYPHS[i % STEP_GLYPHS.length]} size={48} />}
              />
            </li>
          ))}
        </ol>

        <div className="mt-10">
          <Tile
            href="/witness/share"
            size="wide"
            tone="dark"
            eyebrow="Your story"
            title={
              <>
                Share <span className="text-flame-300">your</span> testimony.
              </>
            }
            sub="Write about your life before, how Jesus met you, and your life now. We'll publish stories that point clearly to Christ, with only your initials if you wish."
            glyph={<Glyph id="flame" size={120} />}
          />
        </div>
      </section>

      {/* Closing */}
      <ScriptureBand
        text={
          <>
            &quot;{bible("Acts 1:8")}&quot;
          </>
        }
        reference="Acts 1:8 — Jesus"
      />
    </Page>
  );
}

const STEP_GLYPHS = ["hands", "ear", "open-book", "cross", "people", "lamp"] as const;
