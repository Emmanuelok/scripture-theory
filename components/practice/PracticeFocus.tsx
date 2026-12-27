"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { useSpeaker } from "@/components/bedside/speak";
import { Icon } from "@/components/bible/icons";
import type { GlyphId } from "@/components/ui/Glyph";
import { lockScroll } from "@/lib/shell";
import { useAwake } from "@/lib/useAwake";
import { glass as glassUrl, windowFor } from "@/lib/windows";

/* ──────────────────────────────────────────────────────────────────
   PracticeFocus — the quiet room a guided practice happens in.

   While someone is walking the examen or a lament the rest of the
   site should fall away: no header, no tabs, one step on the screen.
   This is a full-screen dialog with

     · the practice's own window, dark at first, lit a little with each step;
     · a row naming every step (earlier steps are tappable);
     · the step itself, scrollable, read aloud if someone asks for it;
     · Back / Next pinned to the bottom edge, where a thumb rests;
     · keyboard: → or Enter next, ← back, Esc to leave.

   It renders through a portal so no ancestor transform can trap it,
   and it sits above the mobile tab bar (the controls replace it).
   The parent owns the step index and the words being written, so
   leaving and coming back loses nothing.
────────────────────────────────────────────────────────────────── */

const TYPING = ["INPUT", "TEXTAREA", "SELECT"];
const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function PracticeFocus({
  open,
  practice,
  glass,
  steps,
  index,
  onIndex,
  onLeave,
  onFinish,
  canNext = true,
  nextLabel = "Next",
  finishLabel = "Finish",
  blockedHint,
  bible = "en",
  children,
}: {
  open: boolean;
  /** Name of the practice, shown in the top bar. */
  practice: string;
  glyph?: GlyphId;
  /** The window that lights as the steps go by. Left out, it is the page's own. */
  glass?: string;
  /** One short label per step, in order. */
  steps: string[];
  index: number;
  onIndex: (i: number) => void;
  /** Esc, the Leave button. */
  onLeave: () => void;
  /** Next on the last step. */
  onFinish: () => void;
  /** False while the current step still needs something before moving on. */
  canNext?: boolean;
  nextLabel?: string;
  finishLabel?: string;
  /** Shown beside Next while canNext is false. */
  blockedHint?: string;
  /** The language of the Bible being read, where that isn't English: words marked with it get its own voice. */
  bible?: string;
  children: ReactNode;
}) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const stepRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  // The furthest step reached this sitting — earlier steps can be revisited.
  const [furthest, setFurthest] = useState(index);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setFurthest(index);
  } else if (open && index > furthest) {
    setFurthest(index);
  }

  const last = steps.length - 1;
  const isLast = index >= last;

  // Latest props for the key handler, which is bound once per opening.
  const live = useRef({ index, canNext, isLast, onIndex, onLeave, onFinish });
  useEffect(() => {
    live.current = { index, canNext, isLast, onIndex, onLeave, onFinish };
  });

  // Lock the page behind, remember where focus was, hand it back on close.
  useEffect(() => {
    if (!open) return;
    const returnTo = document.activeElement as HTMLElement | null;
    const unlock = lockScroll();
    return () => {
      unlock();
      returnTo?.focus?.({ preventScroll: true });
    };
  }, [open]);

  // Each step starts at its top, with focus on the step so arrows work at once.
  useEffect(() => {
    if (!open) return;
    scrollRef.current?.scrollTo({ top: 0 });
    stepRef.current?.focus({ preventScroll: true });
  }, [open, index]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const s = live.current;
      const el = e.target as HTMLElement | null;
      const typing = !!el && (el.isContentEditable || TYPING.includes(el.tagName));
      const next = () => {
        if (!s.canNext) return;
        if (s.isLast) s.onFinish();
        else s.onIndex(s.index + 1);
      };

      if (e.key === "Escape") {
        e.preventDefault();
        // First Esc only steps out of the field being typed in.
        if (typing) stepRef.current?.focus({ preventScroll: true });
        else s.onLeave();
        return;
      }
      if (e.key === "Tab") {
        const nodes = dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
        if (!nodes || nodes.length === 0) return;
        const first = nodes[0];
        const lastNode = nodes[nodes.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && (active === first || active === stepRef.current)) {
          e.preventDefault();
          lastNode.focus();
        } else if (!e.shiftKey && active === lastNode) {
          e.preventDefault();
          first.focus();
        }
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        next();
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey || typing) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (s.index > 0) s.onIndex(s.index - 1);
      } else if (e.key === "Enter") {
        // Enter on a button or link is that control's own business.
        if (el && ["BUTTON", "A", "SUMMARY"].includes(el.tagName)) return;
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const path = usePathname();
  const art = glassUrl(glass ?? windowFor(path));
  useAwake(open);

  // The voice reads whatever words the step holds, in the language each is marked with.
  const [aloud, setAloud] = useState(false);
  const { can, say, hush } = useSpeaker("en", 0.9);
  const { can: canRead, say: sayBible } = useSpeaker(bible, 0.9);
  useEffect(() => {
    if (!open || !aloud || !can) return;
    let on = true, t = 0, lines: { t: string; lang: string }[] = [];
    const read = (n: number) => {
      if (!on || n >= lines.length) return;
      const after = () => { t = window.setTimeout(() => read(n + 1), 350); };
      if (lines[n].lang === "en") say(lines[n].t, after);
      else if (canRead && lines[n].lang === bible) sayBible(lines[n].t, after);
      else after();
    };
    t = window.setTimeout(() => { lines = wordsIn(stepRef.current); read(0); }, 450);
    return () => { on = false; window.clearTimeout(t); hush(); };
  }, [open, aloud, can, canRead, bible, index, say, sayBible, hush]);

  if (!open || typeof document === "undefined") return null;

  function next() {
    if (!canNext) return;
    if (isLast) onFinish();
    else onIndex(index + 1);
  }

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-theme="dark"
      className="no-print stage nave walk practice"
    >
      <header className="walk-top">
        <button type="button" onClick={onLeave} className="stage-btn" aria-label={`Leave ${practice}`}>
          <Icon id="close" size={20} />
        </button>
        <div className="min-w-0 flex-1">
          <div id={titleId} className="truncate font-display text-lg leading-tight text-white">{practice}</div>
          <div className="tabular truncate text-[15px] text-white/75" aria-live="polite">
            {index + 1} of {steps.length}, {steps[index]}
          </div>
        </div>
        {can && (
          <button type="button" className="stage-btn px-4" aria-pressed={aloud} onClick={() => setAloud((x) => !x)}>
            <Icon id={aloud ? "stop" : "play"} size={18} /> <span className="max-sm:sr-only">{aloud ? "Stop the voice" : "Read it to me"}</span>
          </button>
        )}
      </header>

      <div className="practice-body">
        <div className="practice-glass" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={art} alt="" width={600} height={800} data-dark />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={art} alt="" width={600} height={800} data-lit style={{ clipPath: `inset(${(1 - (index + 1) / steps.length) * 100}% 0 0 0)` }} />
        </div>
        <div ref={scrollRef} className="practice-scroll">
          <div ref={stepRef} tabIndex={-1} key={index} className="practice-step">
            {children}
          </div>
        </div>
      </div>

      <footer className="practice-foot">
        {!canNext && blockedHint && (
          <p role="status" className="px-4 pt-2.5 text-center text-[15px] text-white/80">{blockedHint}</p>
        )}
        <div className="walk-foot">
          <button type="button" onClick={() => index > 0 && onIndex(index - 1)} disabled={index === 0} className="walk-back">
            <Icon id="arrow-left" size={22} /><span className="sr-only">Back</span>
          </button>
          <ol className="practice-way" aria-label="Steps">
            {steps.map((label, i) => (
              <li key={`${i}-${label}`}>
                <button
                  type="button"
                  disabled={!(i <= furthest && (i <= index || canNext)) || i === index}
                  onClick={() => onIndex(i)}
                  aria-current={i === index ? "step" : undefined}
                  aria-label={`Step ${i + 1}: ${label}`}
                  data-state={i < index ? "done" : i === index ? "now" : undefined}
                />
              </li>
            ))}
          </ol>
          <button type="button" onClick={next} disabled={!canNext} title={!canNext ? blockedHint : undefined} className="walk-next">
            {isLast ? finishLabel : nextLabel} <Icon id="arrow-right" size={20} />
          </button>
        </div>
      </footer>
    </div>,
    document.body,
  );
}

/** The words of a step, line by line, without its buttons, fields, verse numbers and hints. */
function wordsIn(el: HTMLElement | null): { t: string; lang: string }[] {
  if (!el) return [];
  return [...el.querySelectorAll<HTMLElement>("h1, h2, h3, h4, p, blockquote, li")]
    .filter((x) => !x.closest("button, label, form, details:not([open]), .sr-only, [data-quiet]") && !x.querySelector("p, li, blockquote, textarea, input"))
    .map((x) => {
      const copy = x.cloneNode(true) as HTMLElement;
      copy.querySelectorAll("sup, [aria-hidden='true'], .sr-only").forEach((n) => n.remove());
      return { t: (copy.textContent ?? "").replace(/\s+/g, " ").trim(), lang: x.closest<HTMLElement>("[lang]")?.lang || "en" };
    })
    .filter((x) => x.t);
}
