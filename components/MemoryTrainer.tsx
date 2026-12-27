"use client";

import { Pane } from "@/components/ui/Glass";
import { pictureFor } from "@/lib/pictures";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { memoryVerses, themeLabels, type MemoryVerse, type Theme } from "@/data/memory";
import { courseMemoryVerses } from "@/data/courseMemory";
import { useProfile, type MemoryLevel, type MemoryRecord } from "@/lib/profile";
import { dueVerses, keptVerse } from "@/lib/memorySchedule";
import { useRecordActivity } from "@/lib/lastActivity";
import { referenceHref } from "@/lib/reference";
import { toast } from "@/lib/shell";
import { Icon } from "@/components/bible/icons";

/** The garden above the trainer asks for a verse with this event. */
export const MEMORY_PICK_EVENT = "scripture-theory:memory-pick";

const LEVEL_ORDER: MemoryLevel[] = ["reading", "first-letters", "blanks", "recited", "mastered"];

const LEVEL_LABEL: Record<MemoryLevel, string> = {
  reading: "Read it",
  "first-letters": "First letters",
  blanks: "Fill the blanks",
  recited: "Recite",
  mastered: "Mastered",
};

const LEVEL_HELP: Record<MemoryLevel, string> = {
  reading: "Read the verse aloud, slowly, three times. Pay attention to every word.",
  "first-letters":
    "Only the first letter of each word is shown. Try to say the whole verse using just these letters as prompts.",
  blanks:
    "Some key words are hidden. Speak the whole verse, filling in the missing words, and tap a gap if you need to see it.",
  recited:
    "Now recite the verse without looking. When you can do it three days in a row, mark it Mastered.",
  mastered: "You can recall this verse from memory. Keep it warm by reciting it weekly.",
};

const ALL_THEMES = Array.from(new Set(memoryVerses.map((v) => v.theme))) as Theme[];

export default function MemoryTrainer({
  initialVerseId,
  dailyVerses = [],
}: {
  initialVerseId?: string;
  /** Today's verse and the days before it, newest first. */
  dailyVerses?: MemoryVerse[];
}) {
  const { profile, update, mounted } = useProfile();

  // When arriving from the course (or a verse permalink), a custom verse
  // can be passed via ?ref=...&text=... — we treat it as a one-off
  // "extra" verse alongside the catalog and switch to it immediately.
  const [customVerse, setCustomVerse] = useState<MemoryVerse | null>(null);
  const [activeId, setActiveId] = useState<string>(initialVerseId ?? memoryVerses[0].id);
  const [themeFilter, setThemeFilter] = useState<Theme | "all">("all");
  const [q, setQ] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  /** Switch verse and bring the practice card back into view. */
  const choose = useCallback((id: string) => {
    setActiveId(id);
    setConfirmReset(false);
    const el = cardRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight * 0.5) {
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    }
  }, []);

  useEffect(() => {
    const onPick = (e: Event) => {
      const id = (e as CustomEvent<{ id?: string }>).detail?.id;
      if (id) choose(id);
    };
    window.addEventListener(MEMORY_PICK_EVENT, onPick);
    return () => window.removeEventListener(MEMORY_PICK_EVENT, onPick);
  }, [choose]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    // ?verse=<id> — a link from the Today panel or a recent day's card.
    const wanted = url.searchParams.get("verse");
    if (wanted) setActiveId(wanted);
    const ref = url.searchParams.get("ref");
    const text = url.searchParams.get("text");
    if (ref && text) {
      const slug = `custom-${ref.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
      const v: MemoryVerse = {
        id: slug,
        ref,
        text,
        translation: url.searchParams.get("from") === "BSB" ? "BSB" : "",
        theme: "discipleship",
        why: "A memory verse from Foundations of the Faith to carry with you this week.",
      };
      setCustomVerse(v);
      setActiveId(slug);
      // Clean the URL so refresh doesn't keep re-seeding
      url.searchParams.delete("ref");
      url.searchParams.delete("text");
      window.history.replaceState(
        {},
        "",
        url.pathname + (url.search ? `?${url.searchParams.toString()}` : "")
      );
    }
  }, []);

  const records = profile.memory ?? [];

  const allVerses = useMemo(() => {
    const out: MemoryVerse[] = [];
    const seen = new Set<string>();
    const add = (v: MemoryVerse | null) => {
      if (!v || seen.has(v.id)) return;
      seen.add(v.id);
      out.push(v);
    };
    if (customVerse) add(customVerse);
    dailyVerses.forEach(add);
    memoryVerses.forEach(add);
    courseMemoryVerses.forEach(add);
    // Earlier verses of the day you started: the record keeps their wording.
    (profile.memory ?? []).forEach((r) => add(keptVerse(r)));
    return out;
  }, [customVerse, dailyVerses, profile.memory]);

  const catalogIds = useMemo(() => new Set(memoryVerses.map((v) => v.id)), []);

  const verse = useMemo(
    () => allVerses.find((v) => v.id === activeId) ?? allVerses[0],
    [activeId, allVerses]
  );

  const record = records.find((r) => r.verseId === verse.id);
  const level: MemoryLevel = record?.level ?? "reading";

  function upsertRecord(patch: Partial<MemoryRecord>) {
    const today = new Date().toISOString();
    const existing = records.find((r) => r.verseId === verse.id);
    const next: MemoryRecord = existing
      ? { ...existing, ...patch, lastPracticedAt: today, attempts: existing.attempts + 1 }
      : {
          verseId: verse.id,
          startedAt: today,
          lastPracticedAt: today,
          attempts: 1,
          level: "reading",
          // Outside the catalog, keep the wording with the record so review works later.
          ...(catalogIds.has(verse.id) ? {} : { ref: verse.ref, text: verse.text, from: verse.translation || undefined }),
          ...patch,
        };
    const others = records.filter((r) => r.verseId !== verse.id);
    update({ memory: [...others, next] });
  }

  function setLevel(newLevel: MemoryLevel) {
    upsertRecord({ level: newLevel });
  }

  function advance() {
    const idx = LEVEL_ORDER.indexOf(level);
    if (idx < LEVEL_ORDER.length - 1) setLevel(LEVEL_ORDER[idx + 1]);
  }

  function regress() {
    const idx = LEVEL_ORDER.indexOf(level);
    if (idx > 0) setLevel(LEVEL_ORDER[idx - 1]);
  }

  function reset() {
    upsertRecord({ level: "reading", attempts: 0 });
    setConfirmReset(false);
    toast(`${verse.ref} reset to the first level`);
  }

  const filtered = useMemo(() => {
    let xs = memoryVerses;
    if (themeFilter !== "all") xs = xs.filter((v) => v.theme === themeFilter);
    if (q.trim()) {
      const n = q.trim().toLowerCase();
      xs = xs.filter(
        (v) => v.ref.toLowerCase().includes(n) || v.text.toLowerCase().includes(n)
      );
    }
    return xs;
  }, [themeFilter, q]);

  const stats = useMemo(() => {
    const counts = { started: 0, mastered: 0 };
    for (const r of records) {
      counts.started++;
      if (r.level === "mastered") counts.mastered++;
    }
    return counts;
  }, [records]);

  const due = useMemo(() => (mounted ? dueVerses(records) : []), [records, mounted]);

  useRecordActivity(
    mounted
      ? {
          type: "memory",
          href: "/memory",
          label: "Memory trainer",
          sublabel: verse.ref,
        }
      : null,
    [mounted, verse.id]
  );

  // Step to the neighbouring verse in whatever list is showing.
  const order = filtered.some((v) => v.id === verse.id) ? filtered : allVerses;
  const at = order.findIndex((v) => v.id === verse.id);
  const prevVerse = at > 0 ? order[at - 1] : null;
  const nextVerse = at >= 0 && at < order.length - 1 ? order[at + 1] : null;
  const levelIdx = LEVEL_ORDER.indexOf(level);
  const verseHref = referenceHref(verse.ref);

  return (
    <div className="space-y-6">
      {mounted && due.length > 0 && (
        <section className="rounded-3xl border border-flame-300 bg-flame-50 p-5 md:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="eyebrow">Due for review · spaced repetition</div>
              <h3 className="mt-1 font-serif text-xl text-ink-900">
                {due.length === 1 ? "One verse to keep warm" : `${due.length} verses to keep warm`}
              </h3>
            </div>
            {due[0] && due[0].verse.id !== verse.id && (
              <button type="button" onClick={() => choose(due[0].verse.id)} className="btn btn-primary btn-sm min-h-[2.5rem]">
                Start the queue
                <Icon id="arrow-right" size={14} />
              </button>
            )}
          </div>
          <p className="mt-1 text-xs text-ink-600">These are due based on when you last practiced them. Click one to review it.</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {due.map((d) => {
              const isActive = d.verse.id === activeId;
              return (
                <li key={d.verse.id}>
                  <button
                    type="button"
                    onClick={() => choose(d.verse.id)}
                    aria-pressed={isActive}
                    className={`chip h-10 !px-3.5 !text-[13px] ${isActive ? "chip-active" : ""}`}
                    title={d.overdue > 0 ? `${d.overdue} day${d.overdue === 1 ? "" : "s"} overdue` : "Due today"}
                  >
                    {d.verse.ref}
                    {d.overdue > 0 && (
                      <span className={isActive ? "opacity-70" : "text-flame-700"}>+{d.overdue}d</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* The practice card */}
      <div ref={cardRef} className="card scroll-mt-24 p-5 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="eyebrow">{themeLabels[verse.theme]}</span>
            <h2 className="mt-1 font-serif text-3xl leading-tight text-ink-900">{verse.ref}</h2>
          </div>
          <div className="flex items-center gap-1">
            <span className="mr-2 text-[13px] font-medium text-ink-500">{verse.translation}</span>
            <button
              type="button"
              onClick={() => prevVerse && choose(prevVerse.id)}
              disabled={!prevVerse}
              aria-label={prevVerse ? `Previous verse, ${prevVerse.ref}` : "Previous verse"}
              className="grid h-11 w-11 place-items-center rounded-full border border-ink-200 bg-card text-ink-700 hover:border-ink-400 disabled:opacity-35"
            >
              <Icon id="chevron-left" size={17} />
            </button>
            <button
              type="button"
              onClick={() => nextVerse && choose(nextVerse.id)}
              disabled={!nextVerse}
              aria-label={nextVerse ? `Next verse, ${nextVerse.ref}` : "Next verse"}
              className="grid h-11 w-11 place-items-center rounded-full border border-ink-200 bg-card text-ink-700 hover:border-ink-400 disabled:opacity-35"
            >
              <Icon id="chevron-right" size={17} />
            </button>
          </div>
        </div>
        {verse.why && <p className="mt-3 text-sm italic text-ink-500">{verse.why}</p>}

        {/* The five levels — go straight to any of them */}
        <div
          className="mt-6 flex flex-wrap gap-1.5"
          role="group"
          aria-label="Practice level"
        >
          {LEVEL_ORDER.map((l, i) => {
            const on = l === level;
            const passed = i < levelIdx;
            return (
              <button
                key={l}
                type="button"
                onClick={() => mounted && setLevel(l)}
                aria-pressed={on}
                className={`inline-flex h-11 shrink-0 items-center gap-2 border px-3.5 text-[13px] transition-colors ${
 on
 ? "border-ink-900 bg-ink-900 text-ink-50"
 : passed
 ? "border-flame-200 bg-flame-50 text-ink-800 hover:border-flame-400"
 : "border-ink-200 bg-card text-ink-600 hover:border-ink-400"
 }`}
              >
                <span
                  className={`tabular grid h-5 w-5 place-items-center rounded-full text-[13px] font-semibold ${
 on ? "bg-ink-50/20" : passed ? "bg-flame-600 text-[rgb(var(--on-flame))]" : "bg-ink-100 text-ink-600"
 }`}
                >
                  {passed ? <Icon id="check" size={10} strokeWidth={3} /> : i + 1}
                </span>
                {LEVEL_LABEL[l]}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-sm leading-relaxed text-ink-700">{LEVEL_HELP[level]}</p>

        <div className="mt-5 min-h-[9rem] rounded-2xl border border-ink-100 bg-card-subtle p-5 md:p-7">
          <VerseRender verse={verse} level={level} />
        </div>

        {mounted && (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {level !== "mastered" && (
              <button type="button" onClick={advance} className="btn btn-primary min-h-[2.75rem]">
                I&apos;m ready for the next level
                <Icon id="arrow-right" size={16} />
              </button>
            )}
            {level !== "reading" && (
              <button type="button" onClick={regress} className="btn btn-outline min-h-[2.75rem]">
                <Icon id="arrow-left" size={16} />
                Step back
              </button>
            )}
            {verseHref && (
              <Link href={verseHref} className="btn btn-ghost min-h-[2.75rem]">
                Read it in context
              </Link>
            )}
            {record &&
              (confirmReset ? (
                <span className="ml-auto inline-flex items-center gap-1 text-xs text-ink-700">
                  Reset this verse?
                  <button type="button" onClick={reset} className="btn btn-dark btn-sm min-h-[2.5rem]">
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="btn btn-ghost btn-sm min-h-[2.5rem]"
                  >
                    Keep
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="btn btn-ghost btn-sm ml-auto min-h-[2.5rem] text-ink-500"
                >
                  Reset
                </button>
              ))}
          </div>
        )}

        {mounted && record && (
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-ink-100 pt-4 text-xs text-ink-500">
            <span>
              Attempts: <strong className="font-medium text-ink-900">{record.attempts}</strong>
            </span>
            <span>
              Started:{" "}
              <strong className="font-medium text-ink-900">
                {new Date(record.startedAt).toLocaleDateString()}
              </strong>
            </span>
            {record.lastPracticedAt && (
              <span>
                Last practiced:{" "}
                <strong className="font-medium text-ink-900">
                  {new Date(record.lastPracticedAt).toLocaleDateString()}
                </strong>
              </span>
            )}
          </div>
        )}
      </div>

      {mounted && (
        <p className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-1 text-sm text-ink-600">
          <span>
            You have started <strong className="font-medium text-ink-900">{stats.started}</strong> of{" "}
            {memoryVerses.length} verses ·{" "}
            <strong className="font-medium text-ink-900">{stats.mastered}</strong> mastered
          </span>
          <span className="text-xs text-ink-500">Progress stays on this device unless you turn on sync.</span>
        </p>
      )}

      <div className="card-subtle p-4 md:p-6">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3">
          <div className="text-[13px] font-medium text-ink-500">Choose a verse</div>
          <span className="tabular text-xs text-ink-500" aria-live="polite">
            {filtered.length} of {memoryVerses.length}
          </span>
        </div>
        <input
          type="search"
          placeholder="Search reference or text…"
          aria-label="Search the memory verses"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="input text-[16px]"
        />
        <div
          className="mask-fade-r -mx-4 mt-3 flex gap-1.5 overflow-x-auto px-4 pb-1 scrollbar-none md:mx-0 md:flex-wrap md:px-0 md:[mask-image:none]"
          role="group"
          aria-label="Theme"
        >
          <FilterPill active={themeFilter === "all"} onClick={() => setThemeFilter("all")}>
            All themes
          </FilterPill>
          {ALL_THEMES.map((t) => (
            <FilterPill key={t} active={themeFilter === t} onClick={() => setThemeFilter(t)}>
              {themeLabels[t]}
            </FilterPill>
          ))}
          <span aria-hidden className="w-4 shrink-0 md:hidden" />
        </div>
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-ink-600">
            No verse matches.{" "}
            <button
              type="button"
              className="text-flame-700 underline-offset-4 hover:underline"
              onClick={() => {
                setQ("");
                setThemeFilter("all");
              }}
            >
              Show all {memoryVerses.length}
            </button>
          </p>
        ) : (
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {filtered.map((v) => (
              <li key={v.id}>
                <VerseRow
                  active={v.id === activeId}
                  onClick={() => choose(v.id)}
                  title={v.ref}
                  sub={themeLabels[v.theme]}
                  level={records.find((x) => x.verseId === v.id)?.level}
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Course memory verses — every memory verse from every course in the growth tract */}
      <details
        className="group rounded-3xl border border-flame-200 bg-flame-50/40"
        open={courseMemoryVerses.some((v) => v.id === activeId) || undefined}
      >
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-3xl p-4 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/25 md:p-6 [&::-webkit-details-marker]:hidden">
          <span className="min-w-0">
            <span className="eyebrow block">From the growth tract</span>
            <span className="mt-1 block font-serif text-xl text-ink-900">
              Course memory verses · {courseMemoryVerses.length}
            </span>
            <span className="mt-0.5 block text-xs text-ink-600">
              All the memory verses from the courses, to keep warm here alongside the catalog above.
            </span>
          </span>
          <span
            aria-hidden
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-flame-200 bg-card text-flame-700 transition-transform duration-200 group-open:rotate-180"
          >
            <Icon id="chevron-down" size={17} />
          </span>
        </summary>
        <ul className="grid gap-2 px-4 pb-4 sm:grid-cols-2 md:px-6 md:pb-6">
          {courseMemoryVerses.map((v) => (
            <li key={v.id}>
              <VerseRow
                active={v.id === activeId}
                onClick={() => choose(v.id)}
                title={v.ref}
                sub={`${v.courseTitle} · Week ${v.week} · ${v.weekTitle}`}
                level={records.find((x) => x.verseId === v.id)?.level}
              />
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}

function VerseRow({
  active,
  onClick,
  title,
  sub,
  level,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  sub: string;
  level?: MemoryLevel;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`group flex min-h-[5rem] w-full items-stretch border text-left transition-colors ${
        active
          ? "border-ink-900 bg-ink-900 text-ink-50"
          : "border-ink-200 bg-card text-ink-900 hover:border-flame-500"
      }`}
    >
      <Pane name={pictureFor({ title: "", reference: title, about: sub })} className="w-20 shrink-0" />
      <span className="min-w-0 flex-1 self-center px-4 py-3">
      <span className="flex items-baseline justify-between gap-2">
        <span className="font-display text-xl leading-tight">{title}</span>
        {level && (
          <span
            className={`shrink-0 text-[13px] font-medium ${
 active ? "text-flame-300" : "text-flame-700"
 }`}
          >
            {LEVEL_LABEL[level]}
          </span>
        )}
      </span>
      <span className={`mt-0.5 block text-[15px] ${active ? "text-ink-200" : "text-ink-600"}`}>{sub}</span>
      </span>
    </button>
  );
}

const SMALL_ACTION =
  "mt-2 inline-flex min-h-[2.5rem] items-center text-sm text-flame-700 underline-offset-4 hover:underline";

function VerseRender({ verse, level }: { verse: MemoryVerse; level: MemoryLevel }) {
  const [revealedBlanks, setRevealedBlanks] = useState<Set<number>>(new Set());
  const [revealAll, setRevealAll] = useState(false);

  // Reset reveal state when verse or level changes
  useEffect(() => {
    setRevealedBlanks(new Set());
    setRevealAll(false);
  }, [verse.id, level]);

  if (level === "reading" || level === "mastered" || revealAll) {
    return (
      <>
        <p className="font-serif text-xl leading-relaxed text-ink-900 md:text-2xl md:leading-relaxed">
          {verse.text}
        </p>
        {revealAll && (
          <button type="button" onClick={() => setRevealAll(false)} className={SMALL_ACTION}>
            Hide again
          </button>
        )}
      </>
    );
  }

  if (level === "first-letters") {
    const firstLetters = verse.text
      .split(/(\s+)/)
      .map((tok) => {
        if (!tok.trim()) return tok;
        // Preserve leading punctuation, take first letter of the word
        const m = tok.match(/^([^a-zA-ZÀ-ſ]*)([a-zA-ZÀ-ſ])([a-zA-ZÀ-ſ]*)([^a-zA-ZÀ-ſ]*)/);
        if (!m) return tok;
        return `${m[1]}${m[2]}${"_".repeat(Math.max(0, m[3].length))}${m[4]}`;
      })
      .join("");
    return (
      <>
        <p className="break-words font-mono text-lg leading-relaxed tracking-wide text-ink-900 md:text-xl">
          {firstLetters}
        </p>
        <button type="button" onClick={() => setRevealAll(true)} className={SMALL_ACTION}>
          Reveal the full verse
        </button>
      </>
    );
  }

  if (level === "blanks") {
    // Hide roughly every 3rd-4th word, deterministic by position
    const words = verse.text.split(/(\s+)/);
    return (
      <>
        <p className="font-serif text-xl leading-[2] text-ink-900 md:text-2xl md:leading-[2]">
          {words.map((tok, i) => {
            if (!tok.trim()) return <span key={i}>{tok}</span>;
            const isWord = /[a-zA-ZÀ-ſ]/.test(tok);
            // Hide ~1 in 3 substantive words deterministically
            const wordIdx = Math.floor(i / 2);
            const shouldHide = isWord && wordIdx % 3 === 1 && tok.length >= 3;
            if (!shouldHide || revealedBlanks.has(i)) {
              return <span key={i}>{tok}</span>;
            }
            return (
              <button
                key={i}
                type="button"
                onClick={() =>
                  setRevealedBlanks((prev) => new Set(prev).add(i))
                }
                className="mx-0.5 inline-block min-w-[2.75rem] rounded-lg bg-flame-100 px-2 py-0.5 text-center leading-normal text-flame-900 hover:bg-flame-200"
                aria-label="Reveal hidden word"
              >
                {"·".repeat(Math.min(tok.length, 6))}
              </button>
            );
          })}
        </p>
        <div className="flex flex-wrap gap-x-4">
          <button type="button" onClick={() => setRevealAll(true)} className={SMALL_ACTION}>
            Reveal all
          </button>
          <button
            type="button"
            onClick={() => setRevealedBlanks(new Set())}
            className={`${SMALL_ACTION} !text-ink-500 hover:!text-ink-900`}
          >
            Hide again
          </button>
        </div>
      </>
    );
  }

  // level === "recited"
  return (
    <>
      <p className="italic text-ink-600">
        Recite the verse from memory. When you&apos;ve spoken it without looking, reveal to check.
      </p>
      <button type="button" onClick={() => setRevealAll(true)} className="btn btn-dark mt-4 min-h-[2.75rem]">
        Reveal to check
      </button>
    </>
  );
}

function FilterPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`chip h-10 shrink-0 !px-3.5 !text-[13px] ${active ? "chip-active" : ""}`}
    >
      {children}
    </button>
  );
}
