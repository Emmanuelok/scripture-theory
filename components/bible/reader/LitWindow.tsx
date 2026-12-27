"use client";

import { useEffect, useRef, useState } from "react";
import { glass } from "@/lib/windows";

/* ──────────────────────────────────────────────────────────────────
   The window you are lighting.

   Every book of the Bible has a window. Until you read, its glass is
   dark; each chapter you mark as read lights its share of the panes,
   from the middle outward, and the last chapter lights the last pane.
   It counts nothing against anyone: there is no streak and no clock,
   only a window that is brighter than it was.
────────────────────────────────────────────────────────────────── */

const cache = new Map<string, Promise<string>>();
const load = (src: string) => {
  let p = cache.get(src);
  if (!p) {
    p = fetch(src).then((r) => (r.ok ? r.text() : Promise.reject(new Error("no window"))));
    p.catch(() => cache.delete(src));
    cache.set(src, p);
  }
  return p;
};

/** How many of a window's panes are lit once `read` of `total` chapters are. */
export function litPanes(panes: number, read: number, total: number): number {
  if (read <= 0 || total <= 0) return 0;
  if (read >= total) return panes;
  return Math.max(1, Math.min(panes - 1, Math.round((panes * read) / total)));
}

export default function LitWindow({
  name,
  read,
  total,
  className = "",
}: {
  name: string;
  read: number;
  total: number;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const lit = useRef(-1);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let off = false;
    lit.current = -1;
    setReady(false);
    load(glass(name))
      .then((svg) => {
        if (off || !box.current) return;
        // Our own file, drawn by scripts/glass: shapes and colours only.
        const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
        const node = document.importNode(doc.documentElement, true);
        node.setAttribute("aria-hidden", "true");
        box.current.replaceChildren(node);
        setReady(true);
      })
      .catch(() => {});
    return () => {
      off = true;
    };
  }, [name]);

  useEffect(() => {
    if (!ready || !box.current) return;
    // The first shape is the lead behind the glass.
    const panes = [...box.current.querySelectorAll<SVGElement>("path")].slice(1);
    const n = litPanes(panes.length, read, total);
    const from = lit.current < 0 ? n : lit.current;
    panes.forEach((p, i) => {
      const on = i < n;
      p.style.transitionDelay = on && i >= from ? `${Math.min(1400, (i - from) * 45)}ms` : "0ms";
      p.toggleAttribute("data-lit", on);
    });
    lit.current = n;
  }, [ready, read, total]);

  return <div ref={box} className={`lit-window ${className}`} aria-hidden />;
}
