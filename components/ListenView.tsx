"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useProfile, type ListeningEntry } from "@/lib/profile";
import {
  listenIntro,
  howGodSpeaks,
  listeningSteps,
  listeningGuards,
  sampleScriptures,
} from "@/data/listen";
import { referenceHref } from "@/lib/reference";
import { toast } from "@/lib/shell";
import CareNote from "@/components/CareNote";
import PracticeFocus from "@/components/practice/PracticeFocus";
import { usePracticeBegin } from "@/components/practice/PracticeBegin";
import {
  Field,
  KeptNote,
  ScriptureQuote,
  StepList,
  StepTitle,
  WRITING,
} from "@/components/practice/parts";

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const EMPTY = { question: "", scriptureRef: "", heard: "", tested: "" };
const STEP_LABELS = listeningSteps.map((s) => s.name.replace(/\.$/, ""));

export default function ListenView() {
  const { profile, update, mounted } = useProfile();
  const entries = profile.listening ?? [];
  const [step, setStep] = useState(0);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(EMPTY);
  const [silenceLeft, setSilenceLeft] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    if (silenceLeft === null) return;
    if (silenceLeft <= 0) return;
    const t = setTimeout(() => setSilenceLeft(silenceLeft - 1), 1000);
    return () => clearTimeout(t);
  }, [silenceLeft]);

  usePracticeBegin(() => setOpen(true));

  if (!mounted) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="skeleton h-72 !rounded-3xl" />
        <div className="skeleton h-40 !rounded-3xl" />
      </div>
    );
  }

  const started = Object.values(draft).some((v) => v.trim().length > 0);
  const isLast = step === listeningSteps.length - 1;

  function save() {
    if (!draft.heard.trim()) return;
    const e: ListeningEntry = {
      id: newId(),
      date: new Date().toISOString(),
      question: draft.question.trim() || undefined,
      scriptureRef: draft.scriptureRef.trim() || undefined,
      heard: draft.heard.trim(),
      tested: draft.tested.trim() || undefined,
    };
    update({ listening: [e, ...entries] });
    setOpen(false);
    setStep(0);
    setDraft(EMPTY);
    setSilenceLeft(null);
    toast("Saved to your listening journal on this device");
  }

  const s = listeningSteps[step];
  const shown = showAll ? entries : entries.slice(0, 4);

  return (
    <div className="space-y-12">
      <section className="card p-6 md:p-10">
        <h2 className="font-serif text-3xl leading-tight text-ink-900 md:text-4xl">{listenIntro.title}</h2>
        {listenIntro.body.map((p, i) => (
          <p key={i} className="mt-4 max-w-prose leading-relaxed text-ink-700">
            {p}
          </p>
        ))}
        <div className="mt-8">
          <StepList steps={STEP_LABELS.map((label) => ({ label }))} />
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
          <button type="button" onClick={() => setOpen(true)} className="btn btn-primary btn-lg">
            {started ? "Continue your listening prayer" : "Begin a listening prayer"}
            <span aria-hidden>→</span>
          </button>
          <KeptNote>What you write stays on this device unless you choose to sync it.</KeptNote>
        </div>
      </section>

      <section className="reveal">
        <h2 className="font-serif text-3xl text-ink-900">Six ways God speaks</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {howGodSpeaks.map((w) => (
            <div key={w.name} className="card p-5 md:p-6">
              <h3 className="font-serif text-lg leading-snug text-ink-900">{w.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-700">{w.body}</p>
              <p className="mt-3 text-xs italic leading-relaxed text-flame-700">— {w.example}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="reveal rounded-3xl border border-flame-500/30 bg-flame-50 p-6 md:p-8">
        <div className="eyebrow">Read these first</div>
        <h2 className="mt-2 font-serif text-3xl text-ink-900">Guardrails</h2>
        <p className="mt-2 text-sm text-ink-700">
          Listening prayer is dangerous without these guardrails, but with them it is safe and life-giving.
        </p>
        <ul className="mt-5 space-y-3 text-sm leading-relaxed text-ink-800">
          {listeningGuards.map((g, i) => (
            <li key={i} className="flex gap-3">
              <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-flame-600" />
              <span>{g}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="reveal">
        <h2 className="font-serif text-3xl text-ink-900">Scriptures to start with</h2>
        <p className="mt-2 text-sm text-ink-600">Open one and read it twice, then sit and listen.</p>
        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {sampleScriptures.map((sc) => {
            const href = referenceHref(sc.ref);
            const inner = (
              <>
                <span className="font-serif text-[1.05rem] text-ink-900">{sc.ref}</span>
                <span className="text-xs text-ink-500">{sc.note}</span>
              </>
            );
            return (
              <li key={sc.ref}>
                {href ? (
                  <Link
                    href={href}
                    className="card card-hover flex min-h-[52px] flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 px-4 py-3"
                  >
                    {inner}
                  </Link>
                ) : (
                  <div className="card flex min-h-[52px] flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 px-4 py-3">
                    {inner}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {entries.length > 0 && (
        <section className="reveal">
          <div className="eyebrow">Your record</div>
          <h2 className="mt-2 font-serif text-3xl text-ink-900">Your listening journal</h2>
          <p className="mt-2 text-sm text-ink-500">
            A record of what you've heard and tested over time. It's kept on this device unless
            you choose to sync it, and then it's locked before it leaves.
          </p>
          <ul className="mt-5 space-y-3">
            {shown.map((e) => (
              <li key={e.id} className="card p-5 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="eyebrow">
                    {new Date(e.date).toLocaleDateString(undefined, {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                    {e.scriptureRef && (
                      <span className="ml-2 normal-case tracking-normal text-ink-500">· {e.scriptureRef}</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof window !== "undefined" && window.confirm("Delete this entry?")) {
                        update({ listening: entries.filter((x) => x.id !== e.id) });
                      }
                    }}
                    className="btn btn-ghost btn-sm -mr-2 text-ink-500"
                  >
                    Delete
                  </button>
                </div>
                {e.question && <p className="mt-2 text-sm italic text-ink-600">"{e.question}"</p>}
                <p className="mt-2 whitespace-pre-wrap font-serif text-[1.05rem] leading-relaxed text-ink-800">
                  {e.heard}
                </p>
                {e.tested && (
                  <p className="mt-3 text-xs leading-relaxed text-ink-500">
                    <span className="font-medium uppercase tracking-[0.18em] text-flame-700">Tested:</span>{" "}
                    {e.tested}
                  </p>
                )}
              </li>
            ))}
          </ul>
          {entries.length > shown.length && (
            <button type="button" onClick={() => setShowAll(true)} className="btn btn-outline btn-sm mt-4">
              Show all {entries.length}
            </button>
          )}
        </section>
      )}

      <PracticeFocus
        open={open}
        practice="Listening Prayer"
        glyph="ear"
        steps={STEP_LABELS}
        index={step}
        onIndex={setStep}
        onLeave={() => setOpen(false)}
        onFinish={save}
        canNext={!isLast || draft.heard.trim().length > 0}
        blockedHint="Write what came in step 4 before saving."
        finishLabel="Save what He said"
      >
        <StepTitle eyebrow={`Step ${s.n} of ${listeningSteps.length} · ${s.name}`} />
        <ScriptureQuote className="mt-5" text={s.scripture.text} reference={s.scripture.ref} />
        <h2 className="mt-6 text-[1.05rem] font-normal leading-relaxed text-ink-700">{s.prompt}</h2>

        {s.n === "3" && (
          <div className="mt-6 space-y-5">
            <Field label="Your question" htmlFor="listen-question">
              <textarea
                id="listen-question"
                value={draft.question}
                onChange={(e) => setDraft({ ...draft, question: e.target.value })}
                rows={3}
                placeholder="Father, what would You say to me about ____?"
                className={`${WRITING} !min-h-[6rem]`}
              />
            </Field>
            <Field label="Scripture you opened (optional)" htmlFor="listen-ref">
              <input
                id="listen-ref"
                value={draft.scriptureRef}
                onChange={(e) => setDraft({ ...draft, scriptureRef: e.target.value })}
                placeholder="e.g. Psalm 23"
                autoComplete="off"
                className="input"
              />
            </Field>
          </div>
        )}

        {s.n === "4" && (
          <div className="surface-night relative mt-6 overflow-hidden rounded-3xl border p-5 md:p-6">
            <span aria-hidden className="night-wash" />
            <div className="relative">
              <div className="text-[10px] font-medium uppercase tracking-[0.2em] text-[rgb(var(--gold-bright))]">
                Silence timer
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-3">
                <span
                  className="tabular font-serif text-4xl text-white"
                  role="timer"
                  aria-label="Silence remaining"
                >
                  {silenceLeft !== null
                    ? `${Math.floor(silenceLeft / 60)}:${String(silenceLeft % 60).padStart(2, "0")}`
                    : "0:00"}
                </span>
                <div className="flex flex-wrap gap-2">
                  {[2, 5, 10].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setSilenceLeft(m * 60)}
                      className="btn btn-night btn-sm min-h-[40px]"
                    >
                      {m} min
                    </button>
                  ))}
                  {silenceLeft !== null && (
                    <button
                      type="button"
                      onClick={() => setSilenceLeft(null)}
                      className="btn btn-primary btn-sm min-h-[40px]"
                    >
                      Stop
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-3 min-h-[1.25rem] text-sm text-[rgb(var(--gold-bright))]" aria-live="polite">
                {silenceLeft === 0 ? "The bell has rung. Write what came." : ""}
              </p>

              <label htmlFor="listen-heard" className="sr-only">
                What came
              </label>
              <textarea
                id="listen-heard"
                value={draft.heard}
                onChange={(e) => setDraft({ ...draft, heard: e.target.value })}
                rows={6}
                placeholder="Write what surfaced, whether a verse, a picture, a word or a stillness. Don't filter it yet."
                className="mt-2 block min-h-[9rem] w-full resize-y rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-3 font-serif text-[1.05rem] leading-relaxed text-white placeholder:font-sans placeholder:text-[0.95rem] placeholder:text-white/45 focus:border-[rgb(var(--gold))] focus:outline-none focus:ring-4 focus:ring-[rgb(var(--gold)/0.2)]"
              />
            </div>
          </div>
        )}

        {s.n === "5" && (
          <Field
            className="mt-6"
            label="How does it test against Scripture, Christ-likeness and the fruit of the Spirit?"
            htmlFor="listen-tested"
          >
            <textarea
              id="listen-tested"
              value={draft.tested}
              onChange={(e) => setDraft({ ...draft, tested: e.target.value })}
              rows={4}
              placeholder="It echoes Romans 8:1; it sounds like the Jesus of the Gospels; it brought peace, not anxiety…"
              className={`${WRITING} !min-h-[7rem]`}
            />
          </Field>
        )}

        {isLast && (
          <p className="mt-8 text-xs text-ink-500">
            For longer reflection, open the{" "}
            <Link href="/secret-place" className="link-underline text-flame-700">
              Secret Place
            </Link>
            .
          </p>
        )}
        <CareNote text={Object.values(draft).join("\n")} className="mt-6" />
      </PracticeFocus>

      <CareNote text={Object.values(draft).join("\n")} />
    </div>
  );
}
