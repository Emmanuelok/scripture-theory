"use client";

import { useCallback, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowIcon } from "@/components/library/icons";

/* ──────────────────────────────────────────────────────────────────
   Selection for the labelled SVG figures (the Twelve, the armour, the
   Beatitudes…).

   The figures used to rely on hover: on a touch screen a tap fired
   mouseenter + focus + click in a row, which selected a part and then
   immediately toggled it off again. Here a part is *pinned* by click,
   tap or keyboard and merely *previewed* by hover, so the detail panel
   behaves the same with a mouse, a finger or the Tab key.
────────────────────────────────────────────────────────────────── */

export function usePartSelection<T extends string | number>(order: T[], initial: T | null = null) {
  const [pinned, setPinned] = useState<T | null>(initial);
  const [hover, setHover] = useState<T | null>(null);
  const active = hover ?? pinned;

  const select = useCallback((id: T | null) => {
    setPinned(id);
    setHover(null);
  }, []);

  const step = useCallback(
    (dir: 1 | -1) => {
      setHover(null);
      setPinned((cur) => {
        if (order.length === 0) return cur;
        const i = cur === null ? -1 : order.indexOf(cur);
        if (i === -1) return dir === 1 ? order[0] : order[order.length - 1];
        return order[(i + dir + order.length) % order.length];
      });
    },
    [order],
  );

  /** Props for the SVG <g> (or any element) that represents one part. */
  const bind = useCallback(
    (id: T, label: string) => ({
      tabIndex: 0,
      role: "button" as const,
      "aria-label": label,
      "aria-pressed": pinned === id,
      onMouseEnter: () => setHover(id),
      onMouseLeave: () => setHover((h) => (h === id ? null : h)),
      onClick: () => select(id),
      onKeyDown: (e: KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          select(id);
        } else if (e.key === "Escape") {
          select(null);
        } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault();
          step(1);
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault();
          step(-1);
        }
      },
      style: { cursor: "pointer", outlineOffset: 4 },
    }),
    [pinned, select, step],
  );

  return { active, pinned, select, step, bind, index: active === null ? -1 : order.indexOf(active) };
}

/**
 * PartRail — every part of a figure as a row of real buttons, so the
 * diagram can be explored by thumb or keyboard without aiming at small
 * SVG labels. Arrow keys move, Home/End jump, Esc clears.
 */
export function PartRail<T extends string | number>({
  label,
  items,
  active,
  onSelect,
  className = "",
}: {
  /** Accessible name, e.g. "The twelve apostles". */
  label: string;
  items: { id: T; label: ReactNode; n?: ReactNode }[];
  active: T | null;
  onSelect: (id: T | null) => void;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function focusAt(i: number) {
    const btns = ref.current?.querySelectorAll<HTMLButtonElement>("button[data-part]");
    const btn = btns?.[i];
    if (!btn) return;
    btn.focus();
    btn.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const cur = items.findIndex((it) => it.id === active);
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (cur + 1) % items.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (cur - 1 + items.length) % items.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = items.length - 1;
    else if (e.key === "Escape") {
      onSelect(null);
      return;
    }
    if (next < 0) return;
    e.preventDefault();
    onSelect(items[next].id);
    focusAt(next);
  }

  const tabStop = items.some((it) => it.id === active) ? active : items[0]?.id;

  return (
    <div
      ref={ref}
      role="toolbar"
      aria-label={label}
      aria-orientation="horizontal"
      onKeyDown={onKeyDown}
      className={`mask-fade-r -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 scrollbar-none md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:[mask-image:none] md:[-webkit-mask-image:none] ${className}`}
    >
      {items.map((it) => {
        const on = it.id === active;
        return (
          <button
            key={String(it.id)}
            type="button"
            data-part
            aria-pressed={on}
            tabIndex={it.id === tabStop ? 0 : -1}
            onClick={() => onSelect(on ? null : it.id)}
            className={[
              "inline-flex min-h-[2.75rem] shrink-0 items-center gap-2 rounded-full border px-3.5 text-[13px] transition-colors duration-150 md:min-h-[2.25rem]",
              on
                ? "border-flame-500 bg-flame-500 font-medium text-white"
                : "border-white/15 bg-white/[0.06] text-white/80 hover:border-white/35 hover:bg-white/10 hover:text-white",
            ].join(" ")}
          >
            {it.n !== undefined && (
              <span
                className={`tabular grid h-5 min-w-[1.25rem] place-items-center rounded-full px-1 text-[10px] font-semibold ${
                  on ? "bg-white/25 text-white" : "bg-white/10 text-[rgb(var(--gold-bright))]"
                }`}
              >
                {it.n}
              </span>
            )}
            {it.label}
          </button>
        );
      })}
      <span aria-hidden className="w-6 shrink-0 md:hidden" />
    </div>
  );
}

/** "‹ 3 of 12 ›" — step through a figure's parts from the detail panel. */
export function PartStepper({
  index,
  total,
  onStep,
  noun = "part",
}: {
  index: number;
  total: number;
  onStep: (dir: 1 | -1) => void;
  noun?: string;
}) {
  const btn =
    "grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/[0.06] text-white/80 transition-colors hover:border-white/35 hover:bg-white/10 hover:text-white md:h-9 md:w-9";
  return (
    <div className="flex items-center gap-2">
      <button type="button" onClick={() => onStep(-1)} aria-label={`Previous ${noun}`} className={btn}>
        <ArrowIcon size={15} className="rotate-180" />
      </button>
      <span className="tabular min-w-[4.5rem] text-center text-xs text-white/60" aria-live="polite">
        {index >= 0 ? `${index + 1} of ${total}` : `${total} ${noun}s`}
      </span>
      <button type="button" onClick={() => onStep(1)} aria-label={`Next ${noun}`} className={btn}>
        <ArrowIcon size={15} />
      </button>
    </div>
  );
}

/**
 * FigureFrame — the shared mount for a diagram: a night surface with a
 * title row, the artwork, and a caption. Wide artwork scrolls inside the
 * frame (with a hint) instead of pushing the page sideways.
 */
export function FigureFrame({
  eyebrow = "Figure",
  title,
  action,
  caption,
  children,
  className = "",
}: {
  eyebrow?: ReactNode;
  title?: ReactNode;
  action?: ReactNode;
  caption?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <figure
      className={`surface-night relative overflow-hidden rounded-[2rem] border p-4 shadow-lift md:p-7 ${className}`}
    >
      <span aria-hidden className="night-wash" />
      <div className="relative">
        {(title || action) && (
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-medium uppercase tracking-[0.22em] text-[rgb(var(--gold-bright))]">
                {eyebrow}
              </div>
              {title && <div className="mt-1 font-serif text-xl leading-snug text-white md:text-2xl">{title}</div>}
            </div>
            {action && <div className="shrink-0">{action}</div>}
          </div>
        )}
        {children}
        {caption && (
          <figcaption className="mt-5 border-t border-white/10 pt-4 text-xs leading-relaxed text-white/60">
            {caption}
          </figcaption>
        )}
      </div>
    </figure>
  );
}

/** A horizontally scrollable stage for artwork wider than the phone. */
export function FigureScroller({
  children,
  minWidth,
  scrollRef,
}: {
  children: ReactNode;
  /** The narrowest the artwork stays legible at, in px. */
  minWidth: number;
  scrollRef?: React.Ref<HTMLDivElement>;
}) {
  return (
    <div>
      <div
        ref={scrollRef}
        tabIndex={0}
        role="group"
        aria-label="Diagram — scroll sideways to see all of it"
        className="-mx-4 overflow-x-auto px-4 pb-2 [scrollbar-color:rgb(255_255_255/0.25)_transparent] md:mx-0 md:px-0"
      >
        <div style={{ minWidth }}>{children}</div>
      </div>
      <p className="mt-1 flex items-center gap-1.5 text-[11px] text-white/50 lg:hidden">
        <ArrowIcon size={12} /> Swipe the figure sideways to see all of it
      </p>
    </div>
  );
}

/**
 * Scroll a FigureScroller so the point at `fraction` (0–1) of the artwork's width sits in the
 * middle of the frame — used when a part is chosen from the rail and may be off-screen on a phone.
 */
export function centerFigureOn(el: HTMLElement | null, fraction: number) {
  if (!el) return;
  const max = el.scrollWidth - el.clientWidth;
  if (max <= 0) return;
  const left = Math.max(0, Math.min(max, fraction * el.scrollWidth - el.clientWidth / 2));
  el.scrollTo({ left, behavior: "smooth" });
}
