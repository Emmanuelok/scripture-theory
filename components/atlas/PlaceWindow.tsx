"use client";

import { useEffect, useRef } from "react";
import type { MapPlace } from "@/lib/server/bible/places";
import { cut, draw, MAKE, paint, type Glass, type Pane } from "./window";

/** One place in its own arched window: its glass in gold, and the towns round about. */
export default function PlaceWindow({ slug, wide }: { slug: string; wide: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let live = true;
    const get = <T,>(u: string) => fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.json() as Promise<T>; });
    Promise.all([get<Glass>(`/atlas/glass.json?v=${MAKE}`), get<MapPlace[]>(`/api/bible/places?v=${MAKE}`), get<Pane[]>(`/atlas/glass-near.json?v=${MAKE}`), wide ? null : get<Pane[]>(`/atlas/glass-close.json?v=${MAKE}`)]).then(async ([g, places, near, close]) => {
      const c = ref.current, at = places.findIndex((p) => p[0] === slug);
      if (!live || !c || at < 0) return;
      const d = draw(g); d.tiers[1] = cut(near, g.land); if (close) d.tiers[2] = cut(close, g.land);
      const display = getComputedStyle(document.documentElement).getPropertyValue("--font-display") || "serif";
      await document.fonts?.load(`400 20px ${display}`).catch(() => {});
      const r = c.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), ctx = c.getContext("2d");
      if (!live || !ctx || !r.width) return;
      c.width = r.width * dpr; c.height = r.height * dpr;
      paint(ctx, d, { view: { x: places[at][3], y: places[at][4], k: wide ? 0.09 : 0.42 }, w: r.width, h: r.height, dpr, places, lit: null, chosen: at, route: [], step: 0, fonts: { display, sans: "sans-serif" } });
    }).catch(() => {});
    return () => { live = false; };
  }, [slug, wide]);
  return <canvas ref={ref} className="place-window" aria-hidden />;
}
