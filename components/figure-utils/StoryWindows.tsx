"use client";

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowIcon } from "@/components/library/icons";

/* ──────────────────────────────────────────────────────────────────
   StoryWindows — a story told in a row of stained-glass windows.

   The window you are on stands large beside its words; the whole row
   stands underneath. Windows you have come to are lit and the ones
   ahead are dark, so the row fills with light as the story goes on.
   Press any window, use the arrow keys, or let it play by itself.
────────────────────────────────────────────────────────────────── */

export type StoryWindow = {
  id: string;
  /** Under its window, on a wide screen. */
  name: string;
  /** The picture, in /public/glass. */
  glass: string;
  /** Small line over the title: where it is written, or when it was. */
  eyebrow?: ReactNode;
  title?: ReactNode;
  body: ReactNode;
  /** How far the window stands above the floor, 0 to 1. */
  rise?: number;
  /** A number to hang on the window, such as how many people stand there. */
  count?: number;
};

export default function StoryWindows({
  label,
  heading,
  windows,
  order = "story",
  start = 0,
  note,
  noun = "window",
  tone = "#4a4038",
  playMs = 4200,
}: {
  /** What the row shows, for someone who cannot see it. */
  label: string;
  heading?: ReactNode;
  windows: StoryWindow[];
  /** A story lights up in order; a set is all lit from the beginning. */
  order?: "story" | "set";
  start?: number;
  note?: ReactNode;
  noun?: string;
  /** The stone a raised window stands on. */
  tone?: string;
  playMs?: number;
}) {
  const uid = useId();
  const n = windows.length;
  const [at, setAt] = useState(start);
  const [seen, setSeen] = useState(start);
  const [play, setPlay] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const w = windows[at];

  const go = useCallback((i: number) => {
    setAt(i);
    setSeen((s) => Math.max(s, i));
  }, []);

  useEffect(() => {
    if (!play) return;
    if (at >= n - 1) {
      setPlay(false);
      return;
    }
    const t = window.setTimeout(() => go(at + 1), playMs);
    return () => window.clearTimeout(t);
  }, [play, at, n, go, playMs]);

  const pick = (i: number, focus = false) => {
    setPlay(false);
    go(i);
    if (focus) tabs.current[i]?.focus();
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const to = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pick((to + n) % n, true);
  };
  const toggle = () => {
    if (play) return setPlay(false);
    if (at >= n - 1) {
      setAt(0);
      setSeen(0);
    }
    setPlay(true);
  };

  const climbs = windows.some((x) => x.rise);

  return (
    <figure className="surface-night story border p-4 md:p-8">
      {heading && <figcaption className="mb-5 font-display text-2xl leading-tight text-white md:text-3xl">{heading}</figcaption>}

      <div className="story-stage" role="tabpanel" id={`${uid}p`} aria-labelledby={`${uid}t${at}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={w.glass + at} src={`/glass/${w.glass}.a.svg`} alt="" width={600} height={800} className="arch story-big" />
        <div className="story-words" aria-live={play ? "off" : "polite"}>
          {w.eyebrow && <div className="text-[13px] font-medium text-[rgb(var(--gold))]">{w.eyebrow}</div>}
          <div className="mt-1.5 font-display text-[1.75rem] leading-[1.1] text-white md:text-4xl">{w.title ?? w.name}</div>
          <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-white/85 md:text-base">{w.body}</div>
        </div>
        <div className="story-keys">
          <button type="button" onClick={() => pick(Math.max(0, at - 1))} disabled={at === 0} aria-label={`Previous ${noun}`} className="story-key">
            <ArrowIcon size={16} className="rotate-180" />
          </button>
          <span className="tabular min-w-[4.25rem] text-center text-[13px] text-white/70">
            {at + 1} of {n}
          </span>
          <button type="button" onClick={() => pick(Math.min(n - 1, at + 1))} disabled={at === n - 1} aria-label={`Next ${noun}`} className="story-key">
            <ArrowIcon size={16} />
          </button>
          <button type="button" onClick={toggle} aria-pressed={play} className="story-key story-play">
            {play ? "Pause" : at >= n - 1 ? "Play again" : "Play"}
          </button>
        </div>
      </div>

      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="story-row"
        data-climbs={climbs || undefined}
        data-long={n > 8 || undefined}
        data-many={n > 11 || undefined}
        style={{ "--n": n, "--half": Math.ceil(n / 2), "--tone": tone } as React.CSSProperties}
      >
        {windows.map((x, i) => (
          <button
            key={x.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${uid}t${i}`}
            aria-selected={i === at}
            aria-controls={`${uid}p`}
            aria-label={`${i + 1}. ${x.name}${x.count ? `, ${x.count} here` : ""}`}
            tabIndex={i === at ? 0 : -1}
            onClick={() => pick(i)}
            className="story-tab"
            data-on={i === at || undefined}
            data-dark={(order === "story" && i > seen) || undefined}
            style={{ "--rise": x.rise ?? 0 } as React.CSSProperties}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/glass/${x.glass}.svg`} alt="" loading="lazy" decoding="async" width={600} height={800} className="arch" />
            {x.count ? <span className="story-count tabular">{x.count}</span> : null}
            <span className="story-stone" aria-hidden />
            <span className="story-name">{x.name}</span>
          </button>
        ))}
      </div>

      {note && <p className="mt-6 border-t border-white/10 pt-4 text-[13px] leading-relaxed text-white/65">{note}</p>}
    </figure>
  );
}
