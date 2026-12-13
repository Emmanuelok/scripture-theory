"use client";

import { useEffect } from "react";

/**
 * Long pages keep their sections folded inside <details>. A link to something
 * inside a folded section (`/jesus#romans`, `/jesus#emphases`) would otherwise
 * land on a closed box, or nowhere at all, because a hidden element has no
 * position to scroll to. This opens every <details> around the target, and the
 * target itself if it is one, then scrolls to it.
 */
export default function OpenOnHash() {
  useEffect(() => {
    function reveal() {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      const target = document.getElementById(id);
      if (!target) return;

      let opened = false;
      for (let el: HTMLElement | null = target; el; el = el.parentElement) {
        if (el instanceof HTMLDetailsElement && !el.open) {
          el.open = true;
          opened = true;
        }
      }
      // The browser already scrolled to a visible target. Only step in when
      // something had to be unfolded first.
      if (!opened) return;
      window.requestAnimationFrame(() => {
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
      });
    }

    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);

  return null;
}
