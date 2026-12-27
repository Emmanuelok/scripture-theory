"use client";

import { useState } from "react";
import Link from "next/link";
import { lamentMovements, lamentIntro, lamentClose } from "@/data/lament";
import CareNote from "@/components/CareNote";
import PracticeFocus from "@/components/practice/PracticeFocus";
import { scrollToPractice, usePracticeBegin } from "@/components/practice/PracticeBegin";
import {
  KeptNote,
  NightCard,
  ScriptureQuote,
  StepList,
  StepTitle,
  WRITING,
} from "@/components/practice/parts";

const MOVEMENT_LABELS = lamentMovements.map((m) => m.name);

export default function LamentView() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);

  const started = Object.values(draft).some((v) => v.trim().length > 0);

  usePracticeBegin(() => {
    if (done) scrollToPractice();
    else setOpen(true);
  });

  function again() {
    setStep(0);
    setDraft({});
    setDone(false);
  }

  const m = lamentMovements[step];

  return (
    <>
      {done ? (
        <NightCard eyebrow="He has heard you.">
          <p className="mt-3 font-serif text-2xl leading-snug text-white md:text-3xl">
            "{lamentClose.scripture}"
          </p>
          <p className="mt-6 max-w-2xl italic leading-relaxed text-white/75">{lamentClose.prayer}</p>

          <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.05] p-5">
            <div className="text-[10px] font-medium uppercase tracking-[0.2em] text-[rgb(var(--gold-bright))]">
              Your lament
            </div>
            <dl className="mt-3 space-y-3 text-sm">
              {lamentMovements.map((mv) => {
                const v = draft[mv.id]?.trim();
                if (!v) return null;
                return (
                  <div key={mv.id}>
                    <dt className="text-xs text-[rgb(var(--gold-bright))]">
                      {mv.number} · {mv.name}
                    </dt>
                    <dd className="mt-1 whitespace-pre-wrap leading-relaxed text-white/90">{v}</dd>
                  </div>
                );
              })}
            </dl>
            <p className="mt-4 text-xs text-white/55">
              We do not save laments to your device. They go to Him and leave no record behind.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={again} className="btn btn-primary">
              Lament again
            </button>
            <Link href="/today" className="btn btn-night">
              Return to today
            </Link>
          </div>
        </NightCard>
      ) : (
        <section className="card p-6 md:p-10">
          <h2 className="font-serif text-3xl leading-tight text-ink-900 md:text-4xl">{lamentIntro.title}</h2>
          {lamentIntro.body.map((p, i) => (
            <p key={i} className="mt-4 max-w-prose leading-relaxed text-ink-700">
              {p}
            </p>
          ))}
          <div className="mt-8">
            <StepList steps={lamentMovements.map((mv) => ({ label: mv.name }))} />
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => setOpen(true)} className="btn btn-primary btn-lg">
              {started ? "Continue the lament" : "Begin the lament"}
              <span aria-hidden>→</span>
            </button>
            <Link href="/secret-place" className="btn btn-outline btn-lg">
              Or open the Secret Place
            </Link>
          </div>
          <KeptNote className="mt-5">
            We do not save laments to your device. They go to Him and leave no record behind.
          </KeptNote>
        </section>
      )}

      <PracticeFocus
        open={open}
        practice="Lament"
        glyph="lament"
        steps={MOVEMENT_LABELS}
        index={step}
        onIndex={setStep}
        onLeave={() => setOpen(false)}
        onFinish={() => {
          setOpen(false);
          setDone(true);
          scrollToPractice();
        }}
        nextLabel="Next movement"
        finishLabel="Lay it before Him"
      >
        <StepTitle eyebrow={`Movement ${m.number} of Five · ${m.name}`} />
        <ScriptureQuote className="mt-5" text={m.scripture.text} reference={m.scripture.ref} />
        <h2 className="mt-7 font-serif text-xl leading-snug text-ink-900 md:text-2xl">{m.prompt}</h2>
        <p className="mt-3 text-sm leading-relaxed text-ink-600">{m.pastoralNote}</p>
        <label htmlFor={`lament-${m.id}`} className="sr-only">
          {m.name}
        </label>
        <textarea
          id={`lament-${m.id}`}
          value={draft[m.id] ?? ""}
          onChange={(e) => setDraft({ ...draft, [m.id]: e.target.value })}
          rows={6}
          placeholder={m.placeholder}
          className={`${WRITING} mt-6`}
        />
        <CareNote text={Object.values(draft).join("\n")} className="mt-6" />
      </PracticeFocus>

      <CareNote text={Object.values(draft).join("\n")} className="mt-8" />
    </>
  );
}
