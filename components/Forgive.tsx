"use client";

import { useState } from "react";
import Link from "next/link";
import { useProfile, type ForgivenessRecord } from "@/lib/profile";
import {
  forgivenessFoundations,
  forgivenessSteps,
  forgivenessSelf,
  forgivenessGod,
} from "@/data/forgiveness";
import { toast } from "@/lib/shell";
import CareNote from "@/components/CareNote";
import PracticeFocus from "@/components/practice/PracticeFocus";
import { scrollToPractice, usePracticeBegin } from "@/components/practice/PracticeBegin";
import {
  Field,
  KeptNote,
  NightCard,
  ScriptureQuote,
  SelectCard,
  StepTitle,
  WRITING,
} from "@/components/practice/parts";

import quotations from "@/data/quotes/components-Forgive.json";
import { nested, quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

type Mode = "menu" | "self" | "god";

const CHOOSE = "forgive-choose";
const STEP_LABELS = forgivenessSteps.map((s) => s.name.replace(/\.$/, ""));

export default function ForgiveView() {
  const { profile, update, mounted } = useProfile();
  const records = profile.forgiveness ?? [];
  const [mode, setMode] = useState<Mode>("menu");

  // The walk for "someone else" — kept here so leaving the focus room loses nothing.
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [who, setWho] = useState("");
  const [wound, setWound] = useState("");
  const [released, setReleased] = useState(false);

  usePracticeBegin(() => scrollToPractice(CHOOSE));

  if (!mounted) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="skeleton h-40 !rounded-3xl" />
        <div className="skeleton h-56 !rounded-3xl" />
      </div>
    );
  }

  const named = who.trim().length > 0 && wound.trim().length > 0;
  const walking = who.trim().length > 0 || wound.trim().length > 0;

  function release() {
    const notes = forgivenessSteps
      .slice(1)
      .map((sx) => (draft[sx.id]?.trim() ? `${sx.name}\n${draft[sx.id].trim()}` : null))
      .filter(Boolean)
      .join("\n\n");
    const record: ForgivenessRecord = {
      id: newId(),
      who: who.trim(),
      wound: wound.trim(),
      notes,
      createdAt: new Date().toISOString(),
      releasedAt: new Date().toISOString(),
    };
    update({ forgiveness: [record, ...records] });
    setOpen(false);
    setReleased(true);
    setStep(0);
    setDraft({});
    setWho("");
    setWound("");
    scrollToPractice(CHOOSE);
    toast("This walk is kept on this device");
  }

  const s = forgivenessSteps[step];

  return (
    <div className="space-y-12">
      <section className="reveal">
        <h2 className="font-serif text-3xl text-ink-900">Before you begin</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {forgivenessFoundations.map((f) => (
            <div key={f.title} className="card p-5 md:p-6">
              <h3 className="font-serif text-lg leading-snug text-ink-900">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-700">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <div id={CHOOSE} tabIndex={-1} className="scroll-mt-24 space-y-5 outline-none">
        {released ? (
          <NightCard eyebrow="It is finished here.">
            <p className="mt-3 font-serif text-2xl leading-snug text-white md:text-3xl">
              &ldquo;{nested(bible("Luke 23:34 | Father, forgive … are doing"))}&rdquo; — Luke 23:34
            </p>
            <p className="mt-5 max-w-2xl leading-relaxed text-white/75">
              If the feelings rise again, that is not a failure. Walk this path again, since each
              return weakens the hold. He is healing the deep places.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setReleased(false);
                  setMode("menu");
                }}
                className="btn btn-primary"
              >
                Return to the menu
              </button>
              <Link href="/lament" className="btn btn-night">
                Lament if you need to →
              </Link>
            </div>
          </NightCard>
        ) : (
          <section className="card-subtle rounded-3xl border border-ink-200 p-6 md:p-8">
            <h2 className="font-serif text-3xl leading-tight text-ink-900">
              Whom are you here to forgive?
            </h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <SelectCard
                selected={false}
                onClick={() => setOpen(true)}
                title="Someone else"
                sub="A person who hurt you, whether living or gone."
              >
                <span className="mt-3 block text-xs font-medium text-flame-700">
                  {walking ? "Continue this walk →" : "Walk this →"}
                </span>
              </SelectCard>
              <SelectCard
                selected={mode === "self"}
                onClick={() => setMode(mode === "self" ? "menu" : "self")}
                title="Yourself"
                sub="A debt you've been holding against your own life."
              >
                <span className="mt-3 block text-xs font-medium text-flame-700">Walk this →</span>
              </SelectCard>
              <SelectCard
                selected={mode === "god"}
                onClick={() => setMode(mode === "god" ? "menu" : "god")}
                title="An offense toward God"
                sub="Something He allowed that you have not yet released."
              >
                <span className="mt-3 block text-xs font-medium text-flame-700">Walk this →</span>
              </SelectCard>
            </div>
            <KeptNote className="mt-5">
              The walk for someone else has seven steps. Your notes are kept on this device unless
              you choose to sync them, and then they&apos;re locked before they leave it.
            </KeptNote>
          </section>
        )}

        {!released && mode === "self" && <SelfWalk />}
        {!released && mode === "god" && <GodWalk />}
      </div>

      {records.length > 0 && (
        <section className="reveal">
          <div className="eyebrow">Your record</div>
          <h2 className="mt-2 font-serif text-3xl text-ink-900">Your walks</h2>
          <p className="mt-2 text-sm text-ink-500">
            Private notes from past forgiveness walks, kept on this device unless you choose to sync them.
          </p>
          <ul className="mt-5 space-y-3">
            {records.map((r) => (
              <li key={r.id} className="card p-5 text-sm md:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 font-serif text-lg text-ink-900">
                      {r.who}
                      {r.releasedAt && <span className="chip chip-flame !py-0.5 !text-[13px]">released</span>}
                    </div>
                    <div className="mt-1 text-xs leading-relaxed text-ink-500">{r.wound}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof window !== "undefined" && window.confirm("Delete this record?")) {
                        update({ forgiveness: records.filter((x) => x.id !== r.id) });
                      }
                    }}
                    className="btn btn-ghost btn-sm -mr-2 text-ink-500"
                  >
                    Delete
                  </button>
                </div>
                {r.notes && (
                  <p className="mt-3 whitespace-pre-wrap leading-relaxed text-ink-700">{r.notes}</p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <PracticeFocus
        open={open}
        practice="The Forgiveness Walk"
        glyph="forgive"
        steps={STEP_LABELS}
        index={step}
        onIndex={setStep}
        onLeave={() => setOpen(false)}
        onFinish={release}
        canNext={step > 0 || named}
        blockedHint="Name the person and the wound to go on."
        finishLabel="Release it at the cross"
      >
        <StepTitle eyebrow={`Step ${s.n} of ${forgivenessSteps.length} · ${s.name}`} />
        <ScriptureQuote className="mt-5" text={s.scripture.text} reference={s.scripture.ref} />
        <h2 className="mt-6 text-[1.05rem] font-normal leading-relaxed text-ink-700">{s.prompt}</h2>

        {step === 0 ? (
          <div className="mt-6 space-y-5">
            <Field label="Who (name or initials)" htmlFor="forgive-who">
              <input
                id="forgive-who"
                value={who}
                onChange={(e) => setWho(e.target.value)}
                placeholder="J.M."
                autoComplete="off"
                className="input"
              />
            </Field>
            <Field label="The wound" htmlFor="forgive-wound">
              <textarea
                id="forgive-wound"
                value={wound}
                onChange={(e) => setWound(e.target.value)}
                rows={4}
                placeholder="What they did. Be specific."
                className={`${WRITING} !min-h-[7rem]`}
              />
            </Field>
          </div>
        ) : (
          <>
            <label htmlFor={`forgive-${s.id}`} className="sr-only">
              {s.name}
            </label>
            <textarea
              id={`forgive-${s.id}`}
              value={draft[s.id] ?? ""}
              onChange={(e) => setDraft({ ...draft, [s.id]: e.target.value })}
              rows={6}
              placeholder="In your own words, before the Lord…"
              className={`${WRITING} mt-6`}
            />
          </>
        )}
        <CareNote text={[wound, ...Object.values(draft)].join("\n")} className="mt-6" />
      </PracticeFocus>

      <CareNote text={[wound, ...Object.values(draft)].join("\n")} />
    </div>
  );
}

function SelfWalk() {
  return (
    <section className="card animate-fade-in p-6 md:p-8" aria-live="polite">
      <h2 className="font-serif text-2xl text-ink-900 md:text-3xl">Forgiving yourself</h2>
      <p className="mt-3 max-w-prose leading-relaxed text-ink-700">{forgivenessSelf.intro}</p>

      <ol className="mt-6 space-y-3">
        {forgivenessSelf.declaration.map((d, i) => (
          <li key={i} className="flex gap-3 leading-relaxed text-ink-800">
            <span aria-hidden className="tabular mt-0.5 font-serif text-lg leading-none text-flame-700">
              {i + 1}
            </span>
            <span>{d}</span>
          </li>
        ))}
      </ol>

      <p className="mt-6 font-serif italic leading-relaxed text-ink-600">
        &ldquo;{nested(bible("1 John 1:9"))}&rdquo; — 1 John 1:9
      </p>

      <div className="mt-6">
        <Link href="/secret-place" className="btn btn-primary">
          Open the Secret Place to write this →
        </Link>
      </div>
    </section>
  );
}

function GodWalk() {
  return (
    <section className="card animate-fade-in p-6 md:p-8" aria-live="polite">
      <h2 className="font-serif text-2xl text-ink-900 md:text-3xl">When you are angry with God</h2>
      <p className="mt-3 max-w-prose leading-relaxed text-ink-700">{forgivenessGod.intro}</p>

      <ScriptureQuote
        className="mt-6 border-l-2 border-flame-500/60 pl-5"
        text={forgivenessGod.scripture.text}
        reference={forgivenessGod.scripture.ref}
      />

      <div className="mt-7 flex flex-wrap gap-3">
        <Link href="/lament" className="btn btn-primary">
          Walk a lament →
        </Link>
        <Link href="/secret-place" className="btn btn-outline">
          Open the Secret Place
        </Link>
      </div>
    </section>
  );
}
