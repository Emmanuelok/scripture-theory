"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Glyph, type GlyphId } from "@/components/ui/Glyph";
import PracticeFocus from "@/components/practice/PracticeFocus";
import { usePracticeBegin } from "@/components/practice/PracticeBegin";
import { StepTitle } from "@/components/practice/parts";

/* The seven-step liturgy for the Lord's Supper at home. The words are
   shown twice from one source: laid out in full on the page, and one
   step at a time in the focus room for when the bread is in your hand. */

const SPOKEN =
  "border-l-2 border-flame-500/70 pl-4 font-serif text-xl italic leading-snug text-ink-900 md:text-2xl";
const PRAYER = "font-serif text-lg italic leading-relaxed text-ink-800 md:text-xl md:leading-relaxed";

const STEPS: { title: string; glyph: GlyphId; body: ReactNode }[] = [
  {
    title: "Prepare",
    glyph: "examen",
    body: (
      <ul className="space-y-3 leading-relaxed text-ink-800">
        <li>
          <strong>Bread and the cup.</strong> Use ordinary bread (a piece of any loaf will do) and
          grape juice or wine. The elements are simple.
        </li>
        <li>
          <strong>Examination.</strong> "Let a man examine himself, and so let him eat of that
          bread and drink of that cup." (1 Corinthians 11:28) Open the{" "}
          <Link href="/examen" className="link-underline text-flame-700">
            Examen
          </Link>{" "}
          or ask yourself:
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            <li>Have I trusted Jesus Christ as Lord today?</li>
            <li>Is there sin unconfessed? (1 John 1:9 — confess it now.)</li>
            <li>Is there a brother or sister against whom I hold something?</li>
            <li>Am I receiving this meal as His gift, not as my work?</li>
          </ul>
        </li>
        <li>
          <strong>Reconcile if you can.</strong> "Leave your gift before the altar, and go your
          way. First be reconciled to your brother…" (Matthew 5:23–24)
        </li>
      </ul>
    ),
  },
  {
    title: "His own words",
    glyph: "open-book",
    body: (
      <blockquote className="prose-scripture border-l-2 border-flame-500/70 pl-4 font-serif text-lg italic leading-relaxed text-ink-900 md:text-xl md:leading-relaxed">
        "The Lord Jesus on the same night in which He was betrayed took bread; and when He had
        given thanks, He broke it and said, 'Take, eat; this is My body which is broken for
        you; do this in remembrance of Me.' In the same manner He also took the cup after
        supper, saying, 'This cup is the new covenant in My blood. This do, as often as you
        drink it, in remembrance of Me.'"
        <div className="mt-3 font-sans text-xs not-italic text-ink-500">— 1 Corinthians 11:23–25</div>
      </blockquote>
    ),
  },
  {
    title: "Thanksgiving",
    glyph: "hands",
    body: (
      <>
        <p className={PRAYER}>
          Father, we thank You that You so loved the world that You gave Your only begotten Son,
          that whoever believes in Him should not perish but have everlasting life.
        </p>
        <p className={`${PRAYER} mt-4`}>
          We thank You that on the night He was betrayed, He took bread, gave thanks, and broke
          it. So now we take this bread, by His command, in remembrance of Him.
        </p>
      </>
    ),
  },
  {
    title: "The Bread",
    glyph: "bread",
    body: (
      <>
        <p className="leading-relaxed text-ink-800">Take a piece of the bread. Hold it. Say aloud:</p>
        <p className={`${SPOKEN} mt-4`}>
          "Lord Jesus, this is the Bread of Life. This is Your body, broken for me. I receive
          You again, with thanksgiving."
        </p>
        <p className="mt-4 text-ink-700">Eat.</p>
      </>
    ),
  },
  {
    title: "The Cup",
    glyph: "chalice",
    body: (
      <>
        <p className="leading-relaxed text-ink-800">Lift the cup. Say aloud:</p>
        <p className={`${SPOKEN} mt-4`}>
          "Lord Jesus, this is the new covenant in Your blood, poured out for the forgiveness
          of my sins. I receive You again, with thanksgiving."
        </p>
        <p className="mt-4 text-ink-700">Drink.</p>
      </>
    ),
  },
  {
    title: "Pray — for the Body and the world",
    glyph: "globe",
    body: (
      <p className={PRAYER}>
        Father, we are one bread, one body, because we share one Bread (1 Corinthians 10:17).
        Hold Your whole church around the world tonight — those who gather freely, those who
        gather in secret, those who suffer for Your name. Make us one as You and the Son are
        one. Send us out to love and to witness. Come, Lord Jesus.
      </p>
    ),
  },
  {
    title: "Bless and go",
    glyph: "dove",
    body: (
      <p className={PRAYER}>
        "The grace of the Lord Jesus Christ, and the love of God, and the communion of the
        Holy Spirit be with us all. Amen." — 2 Corinthians 13:14
      </p>
    ),
  },
];

const LABELS = STEPS.map((s) => s.title.replace(/ — .*/, ""));

export default function CommunionLiturgy() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  usePracticeBegin(() => setOpen(true));

  const current = STEPS[step];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <div className="eyebrow">The liturgy</div>
          <h2 className="mt-2 font-serif text-3xl leading-tight text-ink-900 md:text-4xl">Seven steps at the table</h2>
        </div>
        <button type="button" onClick={() => setOpen(true)} className="btn btn-primary">
          {step > 0 ? "Continue, one step at a time" : "Walk through it, one step at a time"}
          <span aria-hidden>→</span>
        </button>
      </div>

      <ol className="mt-6 space-y-4">
        {STEPS.map((s, i) => (
          <li key={s.title} className="card relative overflow-hidden p-6 md:p-8">
            <span aria-hidden className="absolute right-5 top-5 text-flame-700/20">
              <Glyph id={s.glyph} size={56} />
            </span>
            <div className="relative">
              <div className="flex items-center gap-3 pr-14">
                <span aria-hidden className="tabular font-serif text-4xl leading-none text-flame-700">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-flame-700">
                    Step {i + 1}
                  </div>
                  <h3 className="font-serif text-2xl text-ink-900">{s.title}</h3>
                </div>
              </div>
              <div className="mt-5 max-w-prose">{s.body}</div>
            </div>
          </li>
        ))}
      </ol>

      <PracticeFocus
        open={open}
        practice="The Lord's Supper at home"
        glyph="chalice"
        steps={LABELS}
        index={step}
        onIndex={setStep}
        onLeave={() => setOpen(false)}
        onFinish={() => {
          setOpen(false);
          setStep(0);
        }}
        finishLabel="Amen"
      >
        <StepTitle eyebrow={`Step ${step + 1} of ${STEPS.length}`}>{current.title}</StepTitle>
        <div className="mt-7">{current.body}</div>
      </PracticeFocus>
    </div>
  );
}
