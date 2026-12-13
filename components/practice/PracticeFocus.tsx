"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Glyph, type GlyphId } from "@/components/ui/Glyph";
import { lockScroll } from "@/lib/shell";

/* ──────────────────────────────────────────────────────────────────
   PracticeFocus — the quiet room a guided practice happens in.

   While someone is walking the examen or a lament the rest of the
   site should fall away: no header, no tabs, one step on the screen.
   This is a full-screen dialog with

     · a progress rail naming every step (earlier steps are tappable);
     · the step itself, centred and scrollable;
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
  glyph = "flame",
  steps,
  index,
  onIndex,
  onLeave,
  onFinish,
  canNext = true,
  nextLabel = "Next",
  finishLabel = "Finish",
  blockedHint,
  children,
}: {
  open: boolean;
  /** Name of the practice, shown in the top bar. */
  practice: string;
  glyph?: GlyphId;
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
      className="no-print fixed inset-0 z-[60] flex animate-fade-in flex-col bg-ink-50 text-ink-900"
      style={{ height: "100dvh" }}
    >
      <span aria-hidden className="aurora opacity-60" />

      {/* Top bar — where you are, and the way out */}
      <header className="relative shrink-0 border-b border-ink-200/70 pt-safe">
        <div className="mx-auto flex w-full max-w-3xl items-center gap-3 px-4 pb-2.5 pt-3 md:px-5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-flame-50 text-flame-700">
            <Glyph id={glyph} size={18} strokeWidth={1.6} />
          </span>
          <div className="min-w-0 flex-1">
            <div id={titleId} className="truncate font-serif text-base leading-tight text-ink-900">
              {practice}
            </div>
            <div className="tabular truncate text-xs text-ink-500" aria-live="polite">
              Step {index + 1} of {steps.length} · {steps[index]}
            </div>
          </div>
          <button
            type="button"
            onClick={onLeave}
            className="btn btn-ghost btn-sm min-h-[44px] shrink-0 !px-3"
            aria-label={`Leave ${practice}`}
          >
            Leave
            <span className="kbd hidden sm:inline-flex">Esc</span>
          </button>
        </div>

        <ol className="mx-auto flex w-full max-w-3xl gap-1.5 px-4 pb-3 md:px-5" aria-label="Steps">
          {steps.map((label, i) => {
            const reachable = i <= furthest && (i <= index || canNext);
            const state = i < index ? "done" : i === index ? "now" : "ahead";
            return (
              <li key={`${i}-${label}`} className="min-w-0 flex-1">
                <button
                  type="button"
                  disabled={!reachable || i === index}
                  onClick={() => onIndex(i)}
                  aria-current={i === index ? "step" : undefined}
                  aria-label={`Step ${i + 1}: ${label}`}
                  className="group block w-full py-1.5 text-left disabled:cursor-default"
                >
                  <span
                    className={`block h-1 rounded-full transition-colors duration-300 ${
                      state === "ahead" ? "bg-ink-200" : state === "now" ? "bg-flame-600" : "bg-flame-300"
                    } ${reachable && i !== index ? "group-hover:bg-flame-500" : ""}`}
                  />
                  <span
                    className={`mt-1.5 hidden truncate text-[11px] md:block ${
                      state === "now" ? "font-medium text-ink-900" : "text-ink-500"
                    }`}
                  >
                    {label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </header>

      {/* The step */}
      <div ref={scrollRef} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div
          ref={stepRef}
          tabIndex={-1}
          key={index}
          className="mx-auto w-full max-w-2xl animate-fade-in px-5 py-8 outline-none md:py-14"
        >
          {children}
        </div>
      </div>

      {/* Controls — at the thumb, clear of everything */}
      <footer className="surface-glass relative shrink-0 border-t border-ink-200/70">
        {!canNext && blockedHint && (
          <p role="status" className="px-4 pt-2.5 text-center text-xs text-ink-500 md:hidden">
            {blockedHint}
          </p>
        )}
        <div
          className="mx-auto flex w-full max-w-3xl items-center gap-3 px-4 pt-3 md:px-5"
          style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom, 0px))" }}
        >
          <button
            type="button"
            onClick={() => index > 0 && onIndex(index - 1)}
            disabled={index === 0}
            className="btn btn-outline min-h-[48px] shrink-0"
          >
            <span aria-hidden>←</span>
            Back
          </button>
          <p className="hidden min-w-0 flex-1 items-center justify-center gap-1.5 text-xs text-ink-500 md:flex">
            {!canNext && blockedHint ? (
              <span>{blockedHint}</span>
            ) : (
              <>
                <span className="kbd">←</span>
                <span className="kbd">→</span>
                <span>to move</span>
                <span aria-hidden className="mx-1 text-ink-300">
                  ·
                </span>
                <span className="kbd">Ctrl</span>
                <span className="kbd">↵</span>
                <span>while writing</span>
              </>
            )}
          </p>
          <button
            type="button"
            onClick={next}
            disabled={!canNext}
            title={!canNext ? blockedHint : undefined}
            className="btn btn-primary ml-auto min-h-[48px] min-w-0 flex-1 md:ml-0 md:flex-none md:px-7"
          >
            <span className="truncate">{isLast ? finishLabel : nextLabel}</span>
            <span aria-hidden>→</span>
          </button>
        </div>
      </footer>
    </div>,
    document.body,
  );
}
