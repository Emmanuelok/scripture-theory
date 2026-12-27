"use client";

import { useLayoutEffect, type RefObject } from "react";

/**
 * Sets the words as large as their box lets them be, between two sizes in
 * pixels. `words` is what is in the box; a new value measures it again.
 */
export function useFit(box: RefObject<HTMLElement>, words: string, least: number, most: number) {
  useLayoutEffect(() => {
    const el = box.current;
    const inner = el?.firstElementChild as HTMLElement | null;
    if (!el || !inner) return;
    const fit = () => {
      const css = getComputedStyle(el);
      const h = el.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom);
      const w = el.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
      if (h <= 0 || w <= 0) return;
      let lo = least, hi = most;
      while (hi - lo > 1) {
        const mid = Math.floor((lo + hi) / 2);
        inner.style.fontSize = `${mid}px`;
        if (inner.offsetHeight <= h && inner.scrollWidth <= w + 1) lo = mid;
        else hi = mid;
      }
      inner.style.fontSize = `${lo}px`;
    };
    fit();
    const o = new ResizeObserver(fit);
    o.observe(el);
    let live = true;
    void document.fonts?.ready.then(() => live && fit());
    return () => { live = false; o.disconnect(); };
  }, [box, words, least, most]);
}
