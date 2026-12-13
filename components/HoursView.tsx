"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { offices, whichOfficeNow, officeIntro, type Office, type OfficeId } from "@/data/hours";
import { referenceHref } from "@/lib/reference";
import PracticeFocus from "@/components/practice/PracticeFocus";
import { usePracticeBegin } from "@/components/practice/PracticeBegin";
import { NightCard, SelectCard, StepTitle } from "@/components/practice/parts";

const noSubscription = () => () => {};

export default function HoursView() {
  // The hour is the reader's, not the server's — it is only known in the browser.
  const now = useSyncExternalStore<OfficeId | null>(noSubscription, whichOfficeNow, () => null);
  const [picked, setPicked] = useState<OfficeId | null>(null);
  const [open, setOpen] = useState(false);
  const [part, setPart] = useState(0);

  const selected = picked ?? now ?? offices[0].id;
  const office = useMemo(() => offices.find((o) => o.id === selected) ?? offices[0], [selected]);

  function pray(id: OfficeId) {
    if (id !== selected) setPart(0);
    setPicked(id);
    setOpen(true);
  }

  // "Begin" in the page header prays the office for this hour.
  usePracticeBegin(() => pray(whichOfficeNow()));

  const current = office.parts[Math.min(part, office.parts.length - 1)];
  const sung = current.kind === "psalm" || current.kind === "canticle";
  const currentHref = current.ref ? referenceHref(current.ref) : null;

  return (
    <div className="space-y-10">
      <section className="card p-6 md:p-10">
        <h2 className="font-serif text-3xl leading-tight text-ink-900 md:text-4xl">{officeIntro.title}</h2>
        {officeIntro.body.map((p, i) => (
          <p key={i} className="mt-4 max-w-prose leading-relaxed text-ink-700">
            {p}
          </p>
        ))}
        <p className="mt-4 text-xs italic text-flame-700">— Psalm 119:164</p>
      </section>

      <section>
        <h2 className="eyebrow">Pick an office</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
          {offices.map((o) => (
            <SelectCard
              key={o.id}
              selected={selected === o.id}
              onClick={() => {
                if (o.id !== selected) setPart(0);
                setPicked(o.id);
              }}
              title={o.name}
              sub={`${o.altName} · ${o.windowLabel}`}
              meta={o.id === now ? "Now" : undefined}
            />
          ))}
        </div>
      </section>

      {now === null ? (
        <div className="skeleton h-96 !rounded-[2rem]" aria-busy="true" />
      ) : (
        <OfficeBlock office={office} onPray={() => pray(office.id)} resuming={part > 0} />
      )}

      <PracticeFocus
        open={open}
        practice={office.name}
        glyph="hours"
        steps={office.parts.map((p) => p.label)}
        index={Math.min(part, office.parts.length - 1)}
        onIndex={setPart}
        onLeave={() => setOpen(false)}
        onFinish={() => {
          setOpen(false);
          setPart(0);
        }}
        finishLabel="Amen"
      >
        <StepTitle eyebrow={current.label} />
        <p
          className={`mt-6 whitespace-pre-line text-ink-900 ${
            sung
              ? "font-serif text-[1.35rem] leading-[1.7] md:text-2xl md:leading-[1.75]"
              : "font-serif text-xl leading-relaxed md:text-[1.6rem] md:leading-relaxed"
          }`}
        >
          {current.text}
        </p>
        {current.ref && (
          <p className="mt-6 text-xs text-ink-500">
            {currentHref ? (
              <Link href={currentHref} className="link-underline hover:text-flame-700">
                {current.ref}
              </Link>
            ) : (
              current.ref
            )}
          </p>
        )}
      </PracticeFocus>
    </div>
  );
}

function OfficeBlock({
  office,
  onPray,
  resuming,
}: {
  office: Office;
  onPray: () => void;
  resuming: boolean;
}) {
  return (
    <NightCard eyebrow={`${office.altName} · ${office.windowLabel}`} title={office.name}>
      <p className="mt-3 max-w-2xl leading-relaxed text-white/75">{office.description}</p>
      <button type="button" onClick={onPray} className="btn btn-primary mt-6">
        {resuming ? "Continue, one part at a time" : "Pray it one part at a time"}
        <span aria-hidden>→</span>
      </button>

      <div className="mt-9 space-y-8">
        {office.parts.map((part, i) => (
          <section key={i}>
            <h3 className="text-[10px] font-medium uppercase tracking-[0.2em] text-[rgb(var(--gold-bright))]">
              {part.label}
              {part.ref && (
                <span className="ml-2 font-normal normal-case tracking-normal text-white/55">· {part.ref}</span>
              )}
            </h3>
            <p
              className={`mt-2 whitespace-pre-line leading-relaxed ${
                part.kind === "psalm" || part.kind === "canticle"
                  ? "font-serif text-lg text-white md:text-xl md:leading-[1.7]"
                  : "text-white/90"
              }`}
            >
              {part.text}
            </p>
          </section>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-3 border-t border-white/10 pt-6">
        <Link href="/secret-place" className="btn btn-primary">
          Sit with Him in the Secret Place →
        </Link>
        <Link href="/examen" className="btn btn-night">
          End-of-day examen →
        </Link>
      </div>
    </NightCard>
  );
}
