"use client";

import { useMemo, useState } from "react";
import { useProfile, type Fast, type FastType } from "@/lib/profile";
import { fastTypes, fastingTeaching, fastingPrayerLiturgy } from "@/data/fasting";
import { toast } from "@/lib/shell";
import { scrollToPractice, usePracticeBegin } from "@/components/practice/PracticeBegin";
import { Field, KeptNote } from "@/components/practice/parts";

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function hoursBetween(a: string, b: string) {
  return Math.max(0, (new Date(b).getTime() - new Date(a).getTime()) / 36e5);
}

function fmtElapsed(hours: number) {
  if (hours < 1) return `${Math.round(hours * 60)} min`;
  if (hours < 24) return `${hours.toFixed(1)} hours`;
  const days = Math.floor(hours / 24);
  const rem = Math.round(hours - days * 24);
  return `${days}d ${rem}h`;
}

export default function FastingView() {
  const { profile, update, mounted } = useProfile();
  const fasts = profile.fasts ?? [];
  const active = fasts.find((f) => !f.endedAt);
  const past = fasts.filter((f) => f.endedAt).sort((a, b) => b.startedAt.localeCompare(a.startedAt));

  const [showStart, setShowStart] = useState(false);

  // "Begin" in the page header opens the form, or returns to the fast in progress.
  usePracticeBegin(() => {
    if (!active) setShowStart(true);
    scrollToPractice();
  });

  if (!mounted) {
    return <div className="skeleton h-64 !rounded-3xl" aria-busy="true" />;
  }

  return (
    <div className="space-y-10">
      {active ? (
        <ActiveFastCard
          fast={active}
          onUpdate={(patch) =>
            update({ fasts: fasts.map((f) => (f.id === active.id ? { ...f, ...patch } : f)) })
          }
          onEnd={(broken) =>
            update({
              fasts: fasts.map((f) =>
                f.id === active.id ? { ...f, endedAt: new Date().toISOString(), broken } : f
              ),
            })
          }
        />
      ) : (
        <div className="card p-6 md:p-9">
          <div className="eyebrow">No active fast</div>
          <h2 className="mt-2 font-serif text-2xl leading-snug text-ink-900 md:text-3xl">
            Begin a fast, set it before the Lord, and then close this page.
          </h2>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <button
              type="button"
              onClick={() => setShowStart((v) => !v)}
              aria-expanded={showStart}
              className={showStart ? "btn btn-outline" : "btn btn-primary btn-lg"}
            >
              {showStart ? "Cancel" : "Start a fast →"}
            </button>
            {!showStart && <KeptNote>The tracker stays on your device unless you turn on sync.</KeptNote>}
          </div>
          {showStart && (
            <StartFastForm
              onStart={(fast) => {
                update({ fasts: [fast, ...fasts] });
                setShowStart(false);
                toast("Your fast has begun");
              }}
            />
          )}
        </div>
      )}

      <section className="reveal">
        <h2 className="font-serif text-3xl text-ink-900">Why fast?</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {fastingTeaching.whyFast.map((t) => (
            <div key={t.title} className="card p-5 md:p-6">
              <h3 className="font-serif text-lg leading-snug text-ink-900">{t.title}</h3>
              <p className="text-sm text-ink-700 mt-2 leading-relaxed">{t.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="reveal">
        <h2 className="font-serif text-3xl text-ink-900">Kinds of fasts</h2>
        <p className="text-sm text-ink-600 mt-2">
          Choose what is faithful for your body and your season. If you&apos;re new to fasting, start small.
        </p>
        <div className="mt-4 space-y-3">
          {fastTypes.map((t) => (
            <details
              key={t.id}
              className="group rounded-2xl border border-ink-200 bg-card open:border-flame-500/70 open:shadow-soft"
            >
              <summary className="flex min-h-[56px] cursor-pointer list-none flex-wrap items-center justify-between gap-3 rounded-2xl p-5 [&::-webkit-details-marker]:hidden">
                <div>
                  <div className="font-serif text-lg text-ink-900">{t.name}</div>
                  <div className="text-xs text-ink-500 mt-0.5">{t.duration}</div>
                </div>
                <span className="text-xs text-flame-700 group-open:hidden">Open →</span>
                <span className="hidden text-xs text-flame-700 group-open:inline">Close ↑</span>
              </summary>
              <div className="space-y-4 px-5 pb-5 text-sm">
                <p className="text-ink-700 leading-relaxed">{t.description}</p>
                <div>
                  <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-flame-700">Practice</div>
                  <p className="text-ink-700 leading-relaxed mt-1">{t.practice}</p>
                </div>
                <div>
                  <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-flame-700">Scripture</div>
                  <ul className="mt-1 space-y-1.5">
                    {t.scripture.map((s) => (
                      <li key={s.ref} className="text-ink-700">
                        <span className="italic">"{s.text}"</span>{" "}
                        <span className="text-ink-500">— {s.ref}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-flame-700">Take care</div>
                  <ul className="mt-1 list-disc pl-5 text-ink-700 space-y-1">
                    {t.cautions.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </details>
          ))}
        </div>
      </section>

      <section className="card-subtle p-6 md:p-8">
        <h2 className="font-serif text-3xl text-ink-900">How to begin</h2>
        <ol className="mt-4 space-y-2 list-decimal pl-5 text-ink-700 text-sm leading-relaxed">
          {fastingTeaching.howToBegin.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ol>
      </section>

      <section className="rounded-3xl border border-flame-500/30 bg-flame-50 p-6 md:p-8">
        <h2 className="font-serif text-3xl text-ink-900">Take heed</h2>
        <ul className="mt-4 space-y-2 list-disc pl-5 text-ink-700 text-sm leading-relaxed">
          {fastingTeaching.warnings.map((w, i) => (
            <li key={i}>{w}</li>
          ))}
        </ul>
      </section>

      {past.length > 0 && (
        <section className="reveal">
          <div className="eyebrow">Your record</div>
          <h2 className="mt-2 font-serif text-3xl text-ink-900">Your fasts</h2>
          <ul className="mt-4 space-y-3">
            {past.map((f) => {
              const fdef = fastTypes.find((t) => t.id === f.type);
              const dur = f.endedAt ? hoursBetween(f.startedAt, f.endedAt) : 0;
              return (
                <li
                  key={f.id}
                  className="card flex flex-wrap items-center justify-between gap-3 p-4 text-sm md:px-5"
                >
                  <div>
                    <div className="font-serif text-ink-900">
                      {fdef?.name ?? f.type} {f.broken && <span className="text-flame-700">· broken early</span>}
                    </div>
                    <div className="text-ink-500 text-xs">
                      {new Date(f.startedAt).toLocaleDateString()} · {fmtElapsed(dur)} · "{f.focus}"
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof window !== "undefined" && window.confirm("Delete this fast from your record?")) {
                        update({ fasts: fasts.filter((x) => x.id !== f.id) });
                      }
                    }}
                    className="btn btn-ghost btn-sm -mr-2 text-ink-500"
                  >
                    Delete
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

function ActiveFastCard({
  fast,
  onUpdate,
  onEnd,
}: {
  fast: Fast;
  onUpdate: (patch: Partial<Fast>) => void;
  onEnd: (broken: boolean) => void;
}) {
  const fdef = fastTypes.find((t) => t.id === fast.type);
  const elapsed = useMemo(() => hoursBetween(fast.startedAt, new Date().toISOString()), [fast.startedAt]);
  const target = fast.endsAt ? hoursBetween(fast.startedAt, fast.endsAt) : null;
  const pct = target ? Math.min(100, (elapsed / target) * 100) : null;

  const phase = elapsed < 6 ? "morning" : elapsed < 18 ? "midday" : "breaking";
  const liturgy = fastingPrayerLiturgy[phase as keyof typeof fastingPrayerLiturgy];

  return (
    <section className="surface-night relative overflow-hidden rounded-[2rem] border p-6 shadow-lift md:p-9">
      <span aria-hidden className="night-wash" />
      <div className="relative">
      <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-[rgb(var(--gold-bright))]">
        Active fast · before the Lord
      </div>
      <h2 className="mt-2 font-serif text-3xl leading-tight text-white md:text-4xl">{fdef?.name ?? fast.type}</h2>
      <p className="mt-2 font-serif text-lg italic text-white/75">"{fast.focus}"</p>

      <div className="mt-6 flex flex-wrap items-baseline gap-x-8 gap-y-3">
        <div>
          <div className="text-[10px] font-medium uppercase tracking-[0.2em] text-[rgb(var(--gold-bright))]">
            Elapsed
          </div>
          <div className="tabular font-serif text-3xl text-white">{fmtElapsed(elapsed)}</div>
        </div>
        {target !== null && (
          <div>
            <div className="text-[10px] font-medium uppercase tracking-[0.2em] text-[rgb(var(--gold-bright))]">
              Target
            </div>
            <div className="tabular font-serif text-3xl text-white">{fmtElapsed(target)}</div>
          </div>
        )}
      </div>
      {pct !== null && (
        <div
          className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10"
          role="progressbar"
          aria-label="Time elapsed toward the planned length"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pct)}
        >
          <div className="h-full rounded-full bg-flame-500" style={{ width: `${pct}%` }} />
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.05] p-5">
        <div className="text-[10px] uppercase font-medium tracking-[0.2em] text-[rgb(var(--gold-bright))]">
          Pray now · {phase}
        </div>
        <ul className="mt-3 space-y-2 text-[0.95rem] leading-relaxed text-white/90">
          {liturgy.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          onClick={() => onEnd(false)}
          className="btn btn-primary"
        >
          End and give thanks
        </button>
        <button
          onClick={() => {
            if (typeof window !== "undefined" && window.confirm("Break the fast early?")) {
              onEnd(true);
            }
          }}
          className="btn btn-night"
        >
          Break early, without shame
        </button>
      </div>

      <details className="mt-5 text-sm text-white/70">
        <summary className="inline-flex min-h-[40px] cursor-pointer items-center hover:text-white">
          Add a note
        </summary>
        <textarea
          aria-label="A note on this fast"
          defaultValue={fast.notes ?? ""}
          onBlur={(e) => onUpdate({ notes: e.target.value })}
          rows={3}
          placeholder="What is the Lord saying?"
          className="mt-2 block w-full rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-3 text-white placeholder:text-white/45 focus:border-[rgb(var(--gold))] focus:outline-none focus:ring-4 focus:ring-[rgb(var(--gold)/0.2)]"
        />
      </details>
      </div>
    </section>
  );
}

function StartFastForm({ onStart }: { onStart: (fast: Fast) => void }) {
  const [type, setType] = useState<FastType>("sundown");
  const [focus, setFocus] = useState("");
  const [hours, setHours] = useState(24);

  const fdef = fastTypes.find((t) => t.id === type);

  function begin() {
    if (!focus.trim()) return;
    const now = new Date();
    const endsAt = new Date(now.getTime() + hours * 36e5).toISOString();
    onStart({
      id: newId(),
      type,
      focus: focus.trim(),
      startedAt: now.toISOString(),
      endsAt,
    });
  }

  return (
    <form
      className="mt-6 space-y-5 border-t border-ink-200 pt-6"
      onSubmit={(e) => {
        e.preventDefault();
        begin();
      }}
    >
      <Field label="Kind of fast" htmlFor="fast-kind">
        <select
          id="fast-kind"
          value={type}
          onChange={(e) => setType(e.target.value as FastType)}
          className="input"
        >
          {fastTypes.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name} · {t.duration}
            </option>
          ))}
        </select>
        {fdef && <p className="mt-2 text-xs leading-relaxed text-ink-500">{fdef.description}</p>}
      </Field>

      <Field label="What are you bringing to the Lord?" htmlFor="fast-focus">
        <input
          id="fast-focus"
          value={focus}
          onChange={(e) => setFocus(e.target.value)}
          placeholder="e.g. clarity about a decision · my prodigal child · revival in my city"
          autoComplete="off"
          className="input"
        />
      </Field>

      <Field label="Planned length in hours (optional)" htmlFor="fast-hours">
        <input
          id="fast-hours"
          type="number"
          inputMode="numeric"
          min={1}
          max={24 * 40}
          value={hours}
          onChange={(e) => setHours(Math.max(1, Number(e.target.value)))}
          className="input max-w-[12rem]"
        />
      </Field>

      <button type="submit" disabled={!focus.trim()} className="btn btn-primary">
        Begin before the Lord →
      </button>
    </form>
  );
}
