"use client";

import { useEffect, useState } from "react";

/**
 * useScrollSpy — which of these sections is the reader in right now?
 *
 * Position-based rather than IntersectionObserver-based: the active section
 * is the last one whose top has passed the line just under the sticky
 * chrome. That stays correct for very tall and very short sections alike.
 */
export function useScrollSpy(ids: string[], offset = 150): string | null {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join("|");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const list = key ? key.split("|") : [];
    let raf = 0;
    const measure = () => {
      raf = 0;
      let current: string | null = null;
      for (const id of list) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top - offset <= 0) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [key, offset]);

  return active;
}

/** Fired before a jump so a collapsed section can open itself first. */
export const SECTION_JUMP_EVENT = "scripture-theory:section-jump";

/** Smooth-scroll to a section, honouring reduced-motion. */
export function jumpToSection(id: string) {
  if (typeof window === "undefined") return;
  const el = document.getElementById(id);
  if (!el) return;
  window.dispatchEvent(new CustomEvent<string>(SECTION_JUMP_EVENT, { detail: id }));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}
