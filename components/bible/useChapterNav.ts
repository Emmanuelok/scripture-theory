"use client";

import { useEffect, useRef, type RefObject } from "react";

/* ──────────────────────────────────────────────────────────────────
   Turning the page.

     · ← / →  on a keyboard (never while typing, never under a dialog)
     · a clear horizontal swipe on touch

   The swipe is deliberately hard to trigger by accident: one finger,
   mostly horizontal from its first few pixels, far enough, fast enough,
   not started at the screen edge (the system's own back gesture lives
   there), not inside something that scrolls sideways, and never while
   text is selected.
────────────────────────────────────────────────────────────────── */

const SWIPE_DISTANCE = 72; // px the finger must travel
const SWIPE_MAX_MS = 700;
const EDGE_GUARD = 24; // px from either screen edge

type Options = {
  onPrev?: () => void;
  onNext?: () => void;
  /** The surface that accepts swipes. */
  swipeRef: RefObject<HTMLElement | null>;
  /** Live feedback while a horizontal drag is in progress; (0, false) when it ends. */
  onDrag?: (dx: number, armed: boolean) => void;
};

function hasTextSelection(): boolean {
  const sel = typeof window !== "undefined" ? window.getSelection?.() : null;
  return Boolean(sel && !sel.isCollapsed && sel.toString().trim().length > 0);
}

function isTyping(el: EventTarget | null): boolean {
  const node = el as HTMLElement | null;
  if (!node || !node.tagName) return false;
  return node.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(node.tagName);
}

/** True when the touch began on something that owns horizontal movement itself. */
function ownsHorizontal(target: EventTarget | null, root: HTMLElement): boolean {
  let el = target as HTMLElement | null;
  while (el && el !== root.parentElement) {
    if (isTyping(el) || el.dataset?.noSwipe !== undefined) return true;
    if (el.getAttribute?.("role") === "slider") return true;
    if (el.scrollWidth > el.clientWidth + 4) {
      const ox = window.getComputedStyle(el).overflowX;
      if (ox === "auto" || ox === "scroll") return true;
    }
    el = el.parentElement;
  }
  return false;
}

export function useChapterNav({ onPrev, onNext, swipeRef, onDrag }: Options) {
  // Keep the latest callbacks without re-binding listeners on every render.
  const cb = useRef({ onPrev, onNext, onDrag });
  useEffect(() => {
    cb.current = { onPrev, onNext, onDrag };
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      if (isTyping(e.target)) return;
      const el = e.target as HTMLElement | null;
      // Widgets that use the arrows themselves keep them.
      if (el?.closest?.('[role="slider"], [role="tablist"], [role="radiogroup"], [role="menu"], audio, video')) {
        return;
      }
      if (document.querySelector('[aria-modal="true"]')) return;
      const go = e.key === "ArrowLeft" ? cb.current.onPrev : cb.current.onNext;
      if (!go) return;
      e.preventDefault();
      go();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const root = swipeRef.current;
    if (!root) return;

    let start: { x: number; y: number; t: number } | null = null;
    let axis: "x" | "y" | null = null;

    const reset = () => {
      if (axis === "x") cb.current.onDrag?.(0, false);
      start = null;
      axis = null;
    };

    const onStart = (e: TouchEvent) => {
      reset();
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      if (t.clientX < EDGE_GUARD || t.clientX > window.innerWidth - EDGE_GUARD) return;
      if (hasTextSelection()) return;
      if (document.querySelector('[aria-modal="true"]')) return;
      if (ownsHorizontal(e.target, root)) return;
      start = { x: t.clientX, y: t.clientY, t: Date.now() };
    };

    const onMove = (e: TouchEvent) => {
      if (!start) return;
      if (e.touches.length !== 1) {
        reset();
        return;
      }
      const t = e.touches[0];
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      if (!axis) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        // Decide once, early: anything not clearly sideways is a scroll.
        axis = Math.abs(dx) > Math.abs(dy) * 1.6 ? "x" : "y";
      }
      if (axis === "y" || hasTextSelection()) {
        reset();
        return;
      }
      const canGo = dx < 0 ? Boolean(cb.current.onNext) : Boolean(cb.current.onPrev);
      cb.current.onDrag?.(canGo ? dx : dx * 0.25, canGo && Math.abs(dx) >= SWIPE_DISTANCE);
    };

    const onEnd = (e: TouchEvent) => {
      if (!start || axis !== "x") {
        reset();
        return;
      }
      const t = e.changedTouches[0];
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      const quick = Date.now() - start.t <= SWIPE_MAX_MS;
      const clear = Math.abs(dx) >= SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy) * 2;
      const ok = quick && clear && !hasTextSelection();
      reset();
      if (!ok) return;
      if (dx < 0) cb.current.onNext?.();
      else cb.current.onPrev?.();
    };

    root.addEventListener("touchstart", onStart, { passive: true });
    root.addEventListener("touchmove", onMove, { passive: true });
    root.addEventListener("touchend", onEnd, { passive: true });
    root.addEventListener("touchcancel", reset, { passive: true });
    return () => {
      root.removeEventListener("touchstart", onStart);
      root.removeEventListener("touchmove", onMove);
      root.removeEventListener("touchend", onEnd);
      root.removeEventListener("touchcancel", reset);
    };
  }, [swipeRef]);
}
