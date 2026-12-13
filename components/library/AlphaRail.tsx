"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";

export const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

/**
 * Which letter section sits under the sticky bar right now?
 * Sections are `<section data-letter="A">` inside `listRef`.
 */
export function useLetterSpy(
  listRef: RefObject<HTMLElement | null>,
  barRef: RefObject<HTMLElement | null>,
  letters: string[],
): [string, (ch: string) => void] {
  const [active, setActive] = useState<string>(letters[0] ?? "A");
  const first = letters[0];
  const key = letters.join("");

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const line = (barRef.current?.getBoundingClientRect().bottom ?? 160) + 24;
      let current: string | null = null;
      listRef.current?.querySelectorAll<HTMLElement>("section[data-letter]").forEach((sec) => {
        if (sec.getBoundingClientRect().top <= line) current = sec.dataset.letter ?? null;
      });
      setActive((prev) => current ?? first ?? prev);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
    // `key` stands in for the letters array, which is rebuilt on every filter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, first, listRef, barRef]);

  return [active, setActive];
}

/**
 * The A–Z rail: every letter, those with entries enabled, the one in view
 * lit. Scrolls sideways on small screens; ← → walk the letters.
 */
export function AlphaRail({
  present,
  active,
  onJump,
  noun = "entries",
  className = "",
}: {
  present: Set<string>;
  active: string;
  onJump: (ch: string) => void;
  /** For the disabled letters' label: "No terms under Q". */
  noun?: string;
  className?: string;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const letters = ALPHABET.filter((ch) => present.has(ch));

  // Keep the lit letter visible on the horizontal rail.
  useEffect(() => {
    const rail = railRef.current;
    if (!rail || rail.scrollWidth <= rail.clientWidth) return;
    const btn = rail.querySelector<HTMLElement>(`[data-letter-btn="${active}"]`);
    if (!btn) return;
    rail.scrollTo({ left: Math.max(0, btn.offsetLeft - rail.clientWidth / 2 + btn.clientWidth / 2), behavior: "smooth" });
  }, [active]);

  function onKeyDown(e: KeyboardEvent) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "Home" && e.key !== "End") return;
    if (letters.length === 0) return;
    const i = Math.max(0, letters.indexOf(active));
    const next =
      e.key === "Home"
        ? letters[0]
        : e.key === "End"
          ? letters[letters.length - 1]
          : letters[Math.max(0, Math.min(letters.length - 1, i + (e.key === "ArrowRight" ? 1 : -1)))];
    e.preventDefault();
    onJump(next);
    railRef.current?.querySelector<HTMLElement>(`[data-letter-btn="${next}"]`)?.focus();
  }

  const tabStop = present.has(active) ? active : letters[0];

  return (
    <div
      ref={railRef}
      role="toolbar"
      aria-label="Jump to a letter"
      onKeyDown={onKeyDown}
      className={`mask-fade-r -mx-5 flex gap-1 overflow-x-auto px-5 scrollbar-none lg:mx-0 lg:gap-0 lg:overflow-visible lg:px-0 lg:[mask-image:none] lg:[-webkit-mask-image:none] ${className}`}
    >
      {ALPHABET.map((ch) => {
        const has = present.has(ch);
        const on = has && active === ch;
        return (
          <button
            key={ch}
            type="button"
            data-letter-btn={ch}
            onClick={() => has && onJump(ch)}
            disabled={!has}
            aria-current={on ? "true" : undefined}
            aria-label={has ? `Jump to ${ch}` : `No ${noun} under ${ch}`}
            tabIndex={ch === tabStop ? 0 : -1}
            className="group grid h-11 min-w-[2.5rem] shrink-0 place-items-center rounded-full lg:h-9 lg:min-w-0 lg:flex-1 lg:shrink"
          >
            <span
              className={[
                "grid h-10 w-10 place-items-center rounded-full font-serif text-base transition-colors lg:h-8 lg:w-8",
                on
                  ? "bg-ink-900 text-ink-50"
                  : has
                    ? "text-ink-700 group-hover:bg-flame-50 group-hover:text-flame-700"
                    : "text-ink-300",
              ].join(" ")}
            >
              {ch}
            </span>
          </button>
        );
      })}
      <span aria-hidden className="w-6 shrink-0 lg:hidden" />
    </div>
  );
}

/** ↑ ↓ Home End between rows (`button[data-entry]`) of a reference list. */
export function walkEntries(e: KeyboardEvent, list: HTMLElement | null, searchId: string) {
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home" && e.key !== "End") return;
  const target = e.target as HTMLElement;
  if (!target.matches("button[data-entry]")) return;
  const rows = Array.from(list?.querySelectorAll<HTMLElement>("button[data-entry]") ?? []);
  const i = rows.indexOf(target);
  let next = i;
  if (e.key === "ArrowDown") next = Math.min(rows.length - 1, i + 1);
  else if (e.key === "ArrowUp") next = i - 1;
  else if (e.key === "Home") next = 0;
  else next = rows.length - 1;
  e.preventDefault();
  if (next < 0) {
    document.getElementById(searchId)?.focus();
    return;
  }
  rows[next]?.focus();
}
