import Link from "next/link";
import { PageHero, Tile, Bento } from "@/components/ui/Tile";
import { Glyph } from "@/components/ui/Glyph";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";
import { BIBLES_HELD, FACTS } from "@/lib/facts";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "About — Scripture Theory",
  description:
    "Scripture Theory is a JESUS-centered, inter-denominational platform for anyone, anywhere, who wants to encounter the Lord through His Word.",
};

const PILLARS = [
  {
    glyph: "cross" as const,
    title: "Christ-centered",
    sub: "Jesus is the point of everything on this platform, not just one topic among many.",
  },
  {
    glyph: "open-book" as const,
    title: "One Gospel",
    sub: "Christ died for our sins, was buried, and rose on the third day. This is the gospel Paul received and passed on (1 Cor 15:3–4).",
  },
  {
    glyph: "wreath" as const,
    title: "Inter-denominational",
    sub: "We hold the historic faith of the Church and leave secondary matters to the local body and the conscience.",
  },
  {
    glyph: "eye" as const,
    title: "Reader-respecting",
    sub: "We trust adults to read the Bible for themselves, so we offer authentic public-domain translations, each clearly labeled.",
  },
  {
    glyph: "shield" as const,
    title: "On-device by default",
    sub: "Your notes, prayers, and walk stay on your device unless you turn on sync, and the Secret Place never leaves it.",
  },
  {
    glyph: "globe" as const,
    title: "For every nation",
    sub: `We offer ${BIBLES_HELD}, menus and the Gospel in ${FACTS.siteLanguages} languages, and prayer points for ${FACTS.nations} nations and territories. The whole field is the Lord's.`,
  },
];

const NOT = [
  "We are not a replacement for the local church. Find a faithful body and join it.",
  "We don't preach a prosperity message. The Cross stays at the center.",
  "We are not against tradition. We honor the historic creeds and the saints who came before us.",
  "We are not a 'Bible AI' that rewrites Scripture. We use published translations made by people.",
];

const COMMITMENTS = [
  {
    title: "No AI translation of Scripture",
    body: "Every translation on this site is a published work of human translators, in the public domain or openly licensed by the people who made it. The Bible translations page names each one, its makers and its licence. We will never let a machine paraphrase the Bible into our voice.",
  },
  {
    title: "Real church data only",
    body: "The church finder pulls from OpenStreetMap. We do not invent listings to fill maps.",
  },
  {
    title: "Honest about what we don't know",
    body: "We tell you when a passage is contested and when a translation dates from 1611. If audio fails to load, we say so and offer your device's voice instead.",
  },
];

export default function AboutPage() {
  return (
    <section className="mx-auto max-w-5xl px-5 pt-12 pb-24">
      <PageHero
        eyebrow="About"
        title="We keep Jesus at the center,"
        titleAccent="feed on His Word, and find our home in His Body."
        intro="Scripture Theory is an inter-denominational, Christ-centered platform for anyone, anywhere, who wants to walk with Jesus through the Word. We are not a denomination, we don't represent any single church, and we aren't promoting a brand. We try, imperfectly, to point people to the Lord and to the local Body of believers He has placed near them."
      />

      {/* Why this exists — featured statement card */}
      <Tile
        size="wide"
        tone="dark"
        eyebrow="Why this exists"
        title={
          <>
            Billions of people carry a phone,{" "}
            <span className="text-flame-300">and most are still hungry for the Word.</span>
          </>
        }
        sub="Many do not own a Bible, cannot read the one they have, or have never been shown how. Many believers love Jesus but feel cut off from a faithful body, or don't know where to begin. We wanted to make something small, honest, and free that meets people where they are and walks with them toward wherever Christ is calling them."
        glyph={<Glyph id="lamp" size={120} />}
        className="mt-12"
      />

      {/* Pillars */}
      <div className="mt-12">
        <h2 className="font-serif text-2xl text-ink-900 mb-5">What we are</h2>
        <Bento>
          {PILLARS.map((p) => (
            <Tile
              key={p.title}
              title={p.title}
              sub={p.sub}
              glyph={<Glyph id={p.glyph} size={48} />}
            />
          ))}
        </Bento>
      </div>

      {/* What we're not */}
      <section className="mt-14 rounded-3xl border border-ink-200 bg-card-subtle p-6 md:p-8">
        <div className="text-xs uppercase tracking-widest text-flame-700">What we are not</div>
        <h2 className="font-serif text-2xl md:text-3xl text-ink-900 mt-1">
          Four things we'll never become
        </h2>
        <ul className="mt-5 grid sm:grid-cols-2 gap-3">
          {NOT.map((n) => (
            <li
              key={n}
              className="flex items-start gap-3 rounded-2xl border border-ink-200 bg-card p-4"
            >
              <span className="text-flame-700 mt-0.5">✕</span>
              <span className="text-sm text-ink-700 leading-relaxed">{n}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Editorial commitments */}
      <section className="mt-14">
        <h2 className="font-serif text-2xl text-ink-900 mb-5">Editorial commitments</h2>
        <div className="space-y-3">
          {COMMITMENTS.map((c, i) => (
            <details
              key={c.title}
              className="group rounded-2xl border border-ink-200 bg-card overflow-hidden"
              open={i === 0}
            >
              <summary className="cursor-pointer list-none flex items-center justify-between p-5 hover:bg-card-subtle transition-colors">
                <div className="flex items-baseline gap-3">
                  <span className="text-flame-700 text-[10px] uppercase tracking-widest">
                    Commitment {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-serif text-ink-900 text-lg">{c.title}</span>
                </div>
                <span className="text-flame-700 transition-transform group-open:rotate-45">+</span>
              </summary>
              <div className="px-5 pb-5">
                <p className="text-sm text-ink-700 leading-relaxed">{c.body}</p>
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* Builders */}
      <section className="mt-14 rounded-3xl border border-ink-200 bg-card p-6 md:p-8">
        <div className="text-xs uppercase tracking-widest text-flame-700">Who built this</div>
        <h2 className="font-serif text-2xl md:text-3xl text-ink-900 mt-1">
          A small group of believers using the tools they have
        </h2>
        <p className="mt-3 text-ink-700 leading-relaxed max-w-2xl">
          We made this for the glory of the One who saved us. We are not perfect, so if something
          on this site dishonors Christ or misrepresents His Word, please tell us and we will fix it.
        </p>
      </section>

      {/* Closing — invitation */}
      <div className="mt-14 rounded-3xl bg-ink-900 text-ink-50 p-8 md:p-12 text-center relative overflow-hidden">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-90"
          style={{
            background:
              "radial-gradient(60% 50% at 50% 0%, rgba(249,115,22,0.25), transparent 60%), radial-gradient(60% 50% at 50% 100%, rgba(184,66,12,0.18), transparent 60%)",
          }}
        />
        <div className="relative">
          <p className="font-serif text-2xl md:text-3xl leading-snug italic">
            "{bible("Matthew 11:28")}"
          </p>
          <p className="mt-2 text-ink-300">Matthew 11:28 — Jesus</p>
          <p className="mt-6 text-sm text-ink-300 max-w-xl mx-auto leading-relaxed">
            Believers and skeptics, people coming back after time away, the exhausted, the hungry,
            and the hopeful are all welcome here. Jesus is real, He is good, and He loves you. This
            site is here so you can meet Him in His Word and walk with His people.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-2">
            <Link
              href="/gospel"
              className="rounded-full bg-flame-600 text-ink-50 px-5 py-2.5 text-sm hover:bg-flame-500 transition-colors"
            >
              Read the Gospel →
            </Link>
            <Link
              href="/beliefs"
              className="rounded-full border border-ink-700 text-ink-50 px-5 py-2.5 text-sm hover:border-flame-300 transition-colors"
            >
              What we believe
            </Link>
            <Link
              href="/privacy"
              className="rounded-full border border-ink-700 text-ink-50 px-5 py-2.5 text-sm hover:border-flame-300 transition-colors"
            >
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
