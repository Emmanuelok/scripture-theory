"use client";

import { useMemo, useState, type ReactNode } from "react";
import { localDayKey } from "@/lib/date-helpers";
import { useProfile, type ExamenEntry } from "@/lib/profile";
import { toast } from "@/lib/shell";
import CareNote from "@/components/CareNote";
import PracticeFocus from "@/components/practice/PracticeFocus";
import { scrollToPractice, usePracticeBegin } from "@/components/practice/PracticeBegin";
import { KeptNote, NightCard, StepList, StepTitle, WRITING } from "@/components/practice/parts";
import quotations from "@/data/quotes/components-Examen.json";
import { nested, quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function todayKey() {
  return localDayKey();
}

const STEPS = [
  {
    key: "gratitude" as const,
    eyebrow: "1. Give thanks",
    prompt: "Where was God good to you today? Name one gift, however small.",
    scripture: bible("James 1:17 | Every good … from above"),
    placeholder: "A face, a meal, a mercy, a quiet moment…",
  },
  {
    key: "encounter" as const,
    eyebrow: "2. Notice His presence",
    prompt:
      "Where did you sense the Lord today? It might have been a verse, a person, a nudge, an answered prayer or something beautiful.",
    scripture: bible("Genesis 28:16 | Surely the … unaware of it"),
    placeholder: "What surprised or softened you, and what He may have been saying…",
  },
  {
    key: "conviction" as const,
    eyebrow: "3. Repent without shame",
    prompt:
      "Where did you turn from Him today, whether by what you did, said, thought, or failed to do? Bring it into the light.",
    scripture:
      bible("1 John 1:9"),
    placeholder: "Be honest, because He already loves you. Naming it here loosens its grip.",
  },
  {
    key: "longing" as const,
    eyebrow: "4. Ask for tomorrow",
    prompt: "What do you most need from the Father tomorrow? Ask plainly.",
    scripture:
      bible("Hebrews 4:16"),
    placeholder: "A specific request for the day ahead: work, family, your own heart…",
  },
];

/** "1. Give thanks" → "Give thanks" */
const STEP_LABELS = STEPS.map((s) => s.eyebrow.replace(/^\d+\.\s*/, ""));

type Draft = Pick<ExamenEntry, "gratitude" | "encounter" | "conviction" | "longing">;

export default function ExamenView({ children }: { children?: ReactNode }) {
  const { profile, update, mounted } = useProfile();
  const examens = useMemo(() => profile.examens ?? [], [profile.examens]);
  const today = todayKey();
  const todaysEntry = examens.find((e) => e.date.startsWith(today));

  const [edited, setEdited] = useState<Partial<Draft>>({});
  const [step, setStep] = useState(0);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);

  // What is on the page right now: this sitting's words over tonight's saved entry.
  const draft: Draft = {
    gratitude: edited.gratitude ?? todaysEntry?.gratitude ?? "",
    encounter: edited.encounter ?? todaysEntry?.encounter ?? "",
    conviction: edited.conviction ?? todaysEntry?.conviction ?? "",
    longing: edited.longing ?? todaysEntry?.longing ?? "",
  };
  const started = Object.values(edited).some((v) => (v ?? "").trim().length > 0);
  const done = !!todaysEntry && !editing;

  const past = useMemo(
    () => examens.filter((e) => !e.date.startsWith(today)).sort((a, b) => b.date.localeCompare(a.date)),
    [examens, today],
  );

  function begin() {
    if (done) {
      scrollToPractice();
      return;
    }
    setOpen(true);
  }
  usePracticeBegin(begin);

  function save() {
    const entry: ExamenEntry = {
      id: todaysEntry?.id ?? newId(),
      date: new Date().toISOString(),
      ...draft,
    };
    const next = todaysEntry
      ? examens.map((e) => (e.id === todaysEntry.id ? entry : e))
      : [entry, ...examens];
    update({ examens: next });
    setEdited({});
    setEditing(false);
    setOpen(false);
    setStep(0);
    toast("Tonight's examen is saved on this device");
  }

  if (!mounted) {
    return (
      <div className="space-y-10" aria-busy="true">
        <div className="skeleton h-64 !" />
        {children}
      </div>
    );
  }

  const current = STEPS[step];

  return (
    <div className="space-y-10">
      {done ? (
        <NightCard
          eyebrow="Tonight's examen · saved"
          title={<>&ldquo;{nested(bible("Psalm 127:2 | ^He gives … His beloved"))}&rdquo; — Psalm 127:2</>}
        >
          <p className="mt-4 max-w-2xl leading-relaxed text-white/75">
            Close the screen. Whisper Psalm 4:8 over your bed:{" "}
            <em>
              &ldquo;{nested(bible("Psalm 4:8"))}&rdquo;
            </em>
          </p>
          <button
            type="button"
            onClick={() => {
              setEditing(true);
              setStep(0);
              setOpen(true);
            }}
            className="btn btn-night mt-6"
          >
            Edit today's entry
          </button>
        </NightCard>
      ) : (
        <section className="card p-6 md:p-9">
          <div className="eyebrow">Tonight</div>
          <h2 className="mt-2 font-serif text-3xl leading-tight text-ink-900 md:text-4xl">
            Four questions before you sleep
          </h2>
          <div className="mt-6">
            <StepList steps={STEP_LABELS.map((label) => ({ label }))} />
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
            <button type="button" onClick={() => setOpen(true)} className="btn btn-primary btn-lg">
              {started ? "Continue tonight's examen" : "Begin tonight's examen"}
              <span aria-hidden>→</span>
            </button>
            <KeptNote>Kept on this device unless you choose to sync it.</KeptNote>
          </div>
        </section>
      )}

      {children}

      <PastList past={past} onDelete={(id) => update({ examens: examens.filter((e) => e.id !== id) })} />

      <PracticeFocus
        open={open}
        practice="Daily Examen"
        glyph="examen"
        steps={STEP_LABELS}
        index={step}
        onIndex={setStep}
        onLeave={() => setOpen(false)}
        onFinish={save}
        finishLabel="Save tonight's examen"
      >
        <StepTitle eyebrow={current.eyebrow}>{current.prompt}</StepTitle>
        <p className="mt-4 font-serif text-[1.05rem] italic leading-relaxed text-ink-600">{current.scripture}</p>
        <label htmlFor={`examen-${current.key}`} className="sr-only">
          {current.prompt}
        </label>
        <textarea
          id={`examen-${current.key}`}
          value={draft[current.key]}
          onChange={(e) => setEdited((d) => ({ ...d, [current.key]: e.target.value }))}
          rows={6}
          placeholder={current.placeholder}
          className={`${WRITING} mt-7`}
        />
        <CareNote text={Object.values(draft).join("\n")} className="mt-6" />
      </PracticeFocus>

      <CareNote text={Object.values(edited).join("\n")} />
    </div>
  );
}

function PastList({ past, onDelete }: { past: ExamenEntry[]; onDelete: (id: string) => void }) {
  const [all, setAll] = useState(false);
  if (past.length === 0) return null;
  const shown = all ? past : past.slice(0, 4);
  return (
    <section className="reveal">
      <div className="eyebrow">Your record</div>
      <h2 className="mt-2 font-serif text-3xl text-ink-900">Past examens</h2>
      <p className="mt-2 text-sm text-ink-500">
        A record of God's faithfulness through your days, kept on this device and synced only if you choose.
      </p>
      <ul className="mt-5 space-y-3">
        {shown.map((e) => (
          <li key={e.id} className="card p-5 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="eyebrow">
                {new Date(e.date).toLocaleDateString(undefined, {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}
              </div>
              <button
                type="button"
                onClick={() => {
                  if (typeof window !== "undefined" && window.confirm("Delete this examen?")) {
                    onDelete(e.id);
                  }
                }}
                className="btn btn-ghost btn-sm -mr-2 text-ink-500"
              >
                Delete
              </button>
            </div>
            <dl className="mt-3 grid gap-4 text-sm sm:grid-cols-2">
              <PastField label="Gratitude" value={e.gratitude} />
              <PastField label="Encounter" value={e.encounter} />
              <PastField label="Conviction" value={e.conviction} />
              <PastField label="Tomorrow" value={e.longing} />
            </dl>
          </li>
        ))}
      </ul>
      {past.length > shown.length && (
        <button type="button" onClick={() => setAll(true)} className="btn btn-outline btn-sm mt-4">
          Show all {past.length}
        </button>
      )}
    </section>
  );
}

function PastField({ label, value }: { label: string; value: string }) {
  if (!value?.trim()) return null;
  return (
    <div>
      <dt className="text-[13px] font-medium text-flame-700">{label}</dt>
      <dd className="mt-1 whitespace-pre-wrap leading-relaxed text-ink-800">{value}</dd>
    </div>
  );
}
