"use client";

import { useEffect, useRef } from "react";

/* ──────────────────────────────────────────────────────────────────
   Begin — the one clear action at the top of every practice page.

   The opening of a practice page is rendered on the server, while the
   practice itself is a client component further down. Rather than
   thread state between them, the button raises an event: a guided
   practice that is listening opens itself; otherwise the page scrolls
   to the practice.
────────────────────────────────────────────────────────────────── */

export const PRACTICE_BEGIN = "scripture-theory:practice-begin";
/** id of the element the Begin button falls back to scrolling to. */
export const PRACTICE_ANCHOR = "practice";

/** A guided practice calls this so the page's Begin button opens it. */
export function usePracticeBegin(onBegin: () => void) {
  const latest = useRef(onBegin);
  useEffect(() => {
    latest.current = onBegin;
  });
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      latest.current();
    };
    window.addEventListener(PRACTICE_BEGIN, handler);
    return () => window.removeEventListener(PRACTICE_BEGIN, handler);
  }, []);
}

/** Scroll to the practice and move focus there (keyboard users land in it). */
export function scrollToPractice(id: string = PRACTICE_ANCHOR) {
  if (typeof document === "undefined") return;
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  el.focus({ preventScroll: true });
}

export default function PracticeBegin({
  label,
  className = "btn btn-primary btn-lg",
}: {
  label: string;
  className?: string;
}) {
  function begin() {
    // dispatchEvent returns false when a listener called preventDefault().
    const unhandled = window.dispatchEvent(new CustomEvent(PRACTICE_BEGIN, { cancelable: true }));
    if (unhandled) scrollToPractice();
  }

  return (
    <button type="button" onClick={begin} className={className}>
      {label}
      <span aria-hidden>→</span>
    </button>
  );
}
