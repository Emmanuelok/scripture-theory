"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { useProfile, stageInfo, type DiscipleStage, type DailyNeed } from "@/lib/profile";
import { locales, localeOrder, type LocaleCode } from "@/data/gospel-i18n";
import { Glyph, type GlyphId } from "@/components/ui/Glyph";
import { StepRail, Tick } from "@/components/grow/Steps";

const needs: { id: DailyNeed; label: string; route: string; glyph: GlyphId }[] = [
  { id: "meet", label: "I want to meet Jesus", route: "/gospel", glyph: "cross" },
  { id: "word", label: "I want to open the Word today", route: "/read", glyph: "open-book" },
  { id: "pray", label: "I want to learn to pray", route: "/pray", glyph: "hands" },
  { id: "belong", label: "I'm looking for a local church", route: "/connect", glyph: "church" },
  { id: "today", label: "Just give me today's reading and prayer", route: "/today", glyph: "sun" },
];

const STEPS = [
  { id: "name", label: "Your name" },
  { id: "stage", label: "Where you are" },
  { id: "language", label: "Language" },
  { id: "need", label: "Today" },
];

/** The step after the last question: everything answered, one thing to do. */
const READY = STEPS.length;

export default function StartFlow() {
  const router = useRouter();
  const { profile, update, mounted } = useProfile();

  // Where a returning reader picks up: the first thing still unanswered.
  const resumeAt = !mounted
    ? 0
    : profile.stage && profile.need
      ? READY
      : profile.stage
        ? 2
        : profile.name
          ? 1
          : 0;
  // `chosen` is null until the reader moves; until then we follow `resumeAt`.
  const [chosen, setChosen] = useState<number | null>(null);
  const step = chosen ?? resumeAt;
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const name = nameDraft ?? profile.name ?? "";

  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // Move focus to the new question so keyboard and screen-reader users follow
  // along. Not on first paint: nobody asked for the page to grab focus.
  useEffect(() => {
    if (!moved.current) return;
    headingRef.current?.focus({ preventScroll: true });
    const top = headingRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 80 || top > window.innerHeight * 0.6) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      headingRef.current?.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    }
  }, [step]);

  function go(n: number) {
    moved.current = true;
    setChosen(Math.max(0, Math.min(READY, n)));
  }

  const stages = (Object.keys(stageInfo) as DiscipleStage[]).filter((s) => s !== "pastor");
  const stageOptions: DiscipleStage[] = [...stages, "pastor"];

  function saveName(skip = false) {
    const trimmed = name.trim();
    if (!skip && trimmed.length > 0) update({ name: trimmed });
    go(1);
  }

  function chooseStage(s: DiscipleStage) {
    update({ stage: s, startedAt: profile.startedAt ?? new Date().toISOString() });
    go(2);
  }

  function chooseLocale(code: LocaleCode) {
    update({ locale: code });
    go(3);
  }

  function chooseNeed(n: { id: DailyNeed }) {
    update({ need: n.id });
    go(READY);
  }

  const need = needs.find((n) => n.id === profile.need);
  const stage = profile.stage ? stageInfo[profile.stage] : null;
  const locale = profile.locale ? locales[profile.locale] : null;

  // How far the rail lets the reader jump: every question already answered,
  // plus the one they are on.
  const reach = !mounted ? 0 : profile.stage ? 3 : Math.max(step, profile.name ? 1 : 0);

  if (!mounted) {
    return (
      <div aria-busy="true" aria-label="Loading your answers">
        <div className="skeleton h-11 w-full rounded-xl" />
        <div className="skeleton mt-6 h-80 w-full rounded-3xl" />
      </div>
    );
  }

  return (
    <div>
      {step < READY ? (
        <StepRail
          steps={STEPS}
          current={step}
          onGo={go}
          maxReachable={reach}
          label="Your progress through the questions"
        />
      ) : (
        <div className="flex items-center gap-3 text-sm text-ink-600">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-flame-600 text-[rgb(var(--on-flame))]">
            <Tick size={16} />
          </span>
          You&apos;ve answered all four, and your answers are kept on this device.
        </div>
      )}

      <div key={step} className="rise card mt-6 p-6 shadow-soft md:p-9">
        {step === 0 && (
          <>
            <StepHeading headingRef={headingRef} eyebrow="Question 1 of 4 · optional">
              What may we call you?
            </StepHeading>
            <p className="mt-4 leading-relaxed text-ink-700">
              The Father knows His children by name, and we&apos;d love to call you by yours. Your
              name is kept on this device, and in your account only if you turn on sync. You can skip
              this if you&apos;d rather stay anonymous.
            </p>
            <div className="mt-6">
              <label className="eyebrow" htmlFor="name-input">
                First name (or any name you like)
              </label>
              <input
                id="name-input"
                type="text"
                value={name}
                onChange={(e) => setNameDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") saveName();
                }}
                placeholder="e.g. Emma"
                maxLength={40}
                autoComplete="given-name"
                autoCapitalize="words"
                enterKeyHint="next"
                spellCheck={false}
                className="input mt-2 !text-lg"
              />
            </div>
            <StepActions>
              <button type="button" onClick={() => saveName(true)} className="btn btn-ghost">
                Skip and stay anonymous
              </button>
              <button type="button" onClick={() => saveName()} className="btn btn-primary">
                Continue <span aria-hidden>→</span>
              </button>
            </StepActions>
          </>
        )}

        {step === 1 && (
          <>
            <StepHeading headingRef={headingRef} eyebrow="Question 2 of 4">
              Where are you with Jesus today?
            </StepHeading>
            <p className="mt-4 leading-relaxed text-ink-700">
              There&apos;s no wrong answer. We only ask so we can meet you where you are.
            </p>
            <OptionList
              label="Where are you with Jesus today?"
              value={profile.stage}
              onChoose={(id) => chooseStage(id as DiscipleStage)}
              options={stageOptions.map((s) => ({
                id: s,
                title: stageInfo[s].label,
                sub: stageInfo[s].tagline,
              }))}
            />
            <StepActions>
              <button type="button" onClick={() => go(0)} className="btn btn-ghost">
                <span aria-hidden>←</span> Back
              </button>
              {profile.stage && (
                <button type="button" onClick={() => go(2)} className="btn btn-primary">
                  Continue <span aria-hidden>→</span>
                </button>
              )}
            </StepActions>
          </>
        )}

        {step === 2 && (
          <>
            <StepHeading headingRef={headingRef} eyebrow="Question 3 of 4">
              What language do you read God&apos;s Word in?
            </StepHeading>
            <p className="mt-4 leading-relaxed text-ink-700">
              We&apos;ll set the Gospel, the Lord&apos;s Prayer, and your Today page in this
              language. You can change it anytime.
            </p>
            <OptionList
              label="What language do you read God's Word in?"
              columns
              value={profile.locale}
              onChoose={(id) => chooseLocale(id as LocaleCode)}
              options={localeOrder.map((code) => ({
                id: code,
                title: (
                  <span lang={code} dir={locales[code].meta.dir}>
                    {locales[code].meta.nativeName}
                  </span>
                ),
                sub: locales[code].meta.languageName,
              }))}
            />
            <StepActions>
              <button type="button" onClick={() => go(1)} className="btn btn-ghost">
                <span aria-hidden>←</span> Back
              </button>
              {profile.locale && (
                <button type="button" onClick={() => go(3)} className="btn btn-primary">
                  Continue <span aria-hidden>→</span>
                </button>
              )}
            </StepActions>
          </>
        )}

        {step === 3 && (
          <>
            <StepHeading headingRef={headingRef} eyebrow="Question 4 of 4">
              What do you need most today?
            </StepHeading>
            <p className="mt-4 leading-relaxed text-ink-700">
              We&apos;ll take you to the right starting point now and remember the rest for
              later.
            </p>
            <OptionList
              label="What do you need most today?"
              value={profile.need}
              onChoose={(id) => {
                const n = needs.find((x) => x.id === id);
                if (n) chooseNeed(n);
              }}
              options={needs.map((n) => ({ id: n.id, title: n.label, glyph: n.glyph }))}
            />
            <StepActions>
              <button type="button" onClick={() => go(2)} className="btn btn-ghost">
                <span aria-hidden>←</span> Back
              </button>
              {profile.need && (
                <button type="button" onClick={() => go(READY)} className="btn btn-primary">
                  Continue <span aria-hidden>→</span>
                </button>
              )}
            </StepActions>
          </>
        )}

        {step === READY && (
          <>
            <StepHeading headingRef={headingRef} eyebrow="Your first step">
              {profile.name ? `Thank you, ${profile.name}.` : "Thank you."}
            </StepHeading>
            <p className="mt-4 leading-relaxed text-ink-700">
              Here is where to begin today. Everything else will still be here tomorrow.
            </p>

            {need && (
              <button
                type="button"
                onClick={() => router.push(need.route)}
                className="surface-night group relative mt-6 flex w-full items-center gap-4 overflow-hidden rounded-3xl border p-5 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/30 md:p-6"
              >
                <span aria-hidden className="night-wash" />
                <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/10 text-[rgb(var(--gold-bright))]">
                  <Glyph id={need.glyph} size={24} strokeWidth={1.6} />
                </span>
                <span className="relative min-w-0 flex-1">
                  <span className="block text-[11px] font-medium uppercase tracking-[0.2em] text-[rgb(var(--gold-bright))]">
                    You said
                  </span>
                  <span className="mt-1 block font-serif text-2xl leading-snug text-white">
                    {need.label}
                  </span>
                </span>
                <span className="btn btn-primary relative shrink-0 max-sm:!px-4">
                  <span className="max-sm:sr-only">Take me there</span> <span aria-hidden>→</span>
                </span>
              </button>
            )}

            {stage && stage.route !== need?.route && (
              <p className="mt-4 text-sm leading-relaxed text-ink-600">
                When you have a little longer:{" "}
                <Link href={stage.route} className="link-underline font-medium text-flame-700">
                  {stage.firstStep}
                </Link>
                .
              </p>
            )}

            <dl className="mt-8 divide-y divide-ink-200/70 border-t border-ink-200/70 text-sm">
              <Answer label="Name" value={profile.name || "Anonymous"} onChange={() => go(0)} />
              <Answer
                label="Where you are"
                value={stage?.label ?? "Not answered"}
                onChange={() => go(1)}
              />
              <Answer
                label="Language"
                value={locale ? locale.meta.nativeName : "Not chosen"}
                onChange={() => go(2)}
              />
              <Answer label="Today" value={need?.label ?? "Not answered"} onChange={() => go(3)} />
            </dl>
          </>
        )}
      </div>

      {step > 0 && step < READY && (
        <p className="mt-3 hidden text-xs text-ink-500 md:block">
          Keyboard: press <span className="kbd">1</span>–
          <span className="kbd">
            {step === 1
              ? stageOptions.length
              : step === 2
                ? Math.min(9, localeOrder.length)
                : needs.length}
          </span>{" "}
          to choose, or <span className="kbd">↑</span> <span className="kbd">↓</span> and{" "}
          <span className="kbd">Enter</span>.
        </p>
      )}

      <p className="mt-6 text-xs leading-relaxed text-ink-500">
        Privacy: your answers stay on this device unless you turn on sync in your account. You can
        clear them in a single click from the{" "}
        <Link href="/today" className="underline hover:text-ink-900">
          Today
        </Link>{" "}
        page.
      </p>
    </div>
  );
}

/* ── Pieces ───────────────────────────────────────────────────── */

function StepHeading({
  eyebrow,
  children,
  headingRef,
}: {
  eyebrow: string;
  children: ReactNode;
  headingRef: RefObject<HTMLHeadingElement>;
}) {
  return (
    <>
      <div className="eyebrow">{eyebrow}</div>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mt-2 text-balance font-serif text-3xl leading-tight tracking-tight text-ink-900 focus:outline-none md:text-4xl"
      >
        {children}
      </h2>
    </>
  );
}

function StepActions({ children }: { children: ReactNode }) {
  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-ink-200/70 pt-5">
      {children}
    </div>
  );
}

function Answer({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: () => void;
}) {
  return (
    <div className="flex items-center gap-3 py-1">
      <dt className="w-28 shrink-0 text-xs uppercase tracking-wider text-ink-500">{label}</dt>
      <dd className="min-w-0 flex-1 truncate text-ink-900">{value}</dd>
      <dd>
        <button
          type="button"
          onClick={onChange}
          aria-label={`Change: ${label}`}
          className="min-h-[2.75rem] px-2 text-sm font-medium text-flame-700 hover:underline"
        >
          Change
        </button>
      </dd>
    </div>
  );
}

type Option = { id: string; title: ReactNode; sub?: ReactNode; glyph?: GlyphId };

/**
 * One question's answers, as a radio group: arrow keys move, Enter or Space
 * chooses, and the digits 1–9 choose directly.
 */
function OptionList({
  label,
  options,
  value,
  onChoose,
  columns = false,
}: {
  label: string;
  options: Option[];
  value?: string;
  onChoose: (id: string) => void;
  columns?: boolean;
}) {
  const listRef = useRef<HTMLDivElement>(null);

  // Digits choose from anywhere on the page, unless the reader is typing.
  useEffect(() => {
    function onKey(e: globalThis.KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      const n = Number(e.key);
      if (!Number.isInteger(n) || n < 1 || n > Math.min(9, options.length)) return;
      e.preventDefault();
      onChoose(options[n - 1].id);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [options, onChoose]);

  function onArrow(e: KeyboardEvent<HTMLDivElement>) {
    if (!["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
    const items = Array.from(
      listRef.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]') ?? [],
    );
    if (!items.length) return;
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    let next = at;
    if (e.key === "Home") next = 0;
    else if (e.key === "End") next = items.length - 1;
    else if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (at + 1) % items.length;
    else next = (at - 1 + items.length) % items.length;
    e.preventDefault();
    items[next]?.focus();
  }

  const tabStop = value && options.some((o) => o.id === value) ? value : options[0]?.id;

  return (
    <div
      ref={listRef}
      role="radiogroup"
      aria-label={label}
      onKeyDown={onArrow}
      className={`mt-6 grid gap-2.5 ${columns ? "sm:grid-cols-2" : ""}`}
    >
      {options.map((o, i) => {
        const selected = value === o.id;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={o.id === tabStop ? 0 : -1}
            onClick={() => onChoose(o.id)}
            className={[
              "group flex min-h-[3.5rem] w-full items-center gap-4 rounded-2xl border p-4 text-left transition-colors duration-200",
              "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/25",
              selected
                ? "border-flame-500 bg-flame-50"
                : "border-ink-200 bg-card hover:border-flame-500/70",
            ].join(" ")}
          >
            {o.glyph ? (
              <span
                className={[
                  "grid h-11 w-11 shrink-0 place-items-center rounded-2xl transition-colors",
                  selected
                    ? "bg-flame-600 text-[rgb(var(--on-flame))]"
                    : "bg-flame-50 text-flame-700",
                ].join(" ")}
              >
                <Glyph id={o.glyph} size={20} strokeWidth={1.6} />
              </span>
            ) : (
              i < 9 && (
                <span
                  aria-hidden
                  className={[
                    "tabular hidden h-7 w-7 shrink-0 place-items-center rounded-lg border text-xs md:grid",
                    selected
                      ? "border-flame-500 bg-flame-600 text-[rgb(var(--on-flame))]"
                      : "border-ink-200 text-ink-500",
                  ].join(" ")}
                >
                  {i + 1}
                </span>
              )
            )}
            <span className="min-w-0 flex-1">
              <span className="block font-serif text-lg leading-snug text-ink-900 md:text-xl">
                {o.title}
              </span>
              {o.sub && (
                <span className="mt-1 block text-sm leading-relaxed text-ink-600">{o.sub}</span>
              )}
            </span>
            <span
              aria-hidden
              className={[
                "grid h-6 w-6 shrink-0 place-items-center rounded-full border transition-colors",
                selected
                  ? "border-flame-600 bg-flame-600 text-[rgb(var(--on-flame))]"
                  : "border-ink-300 text-transparent",
              ].join(" ")}
            >
              <Tick size={13} />
            </span>
          </button>
        );
      })}
    </div>
  );
}
