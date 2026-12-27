"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { build, ground, MAKE, marks as over, under, type Mark, type Scene, type World } from "./draw";

let world: Promise<World> | null = null;
const load = () => (world ??= fetch(`/globe/world.json?v=${MAKE}`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then(build).catch((e) => { world = null; throw e; }));

export type Focus = { at: [number, number]; zoom?: number; key: string };
type Props = {
  marks?: Mark[]; chosen?: string | null; gold?: string | null; lit?: Set<string> | null;
  /** turn to this place; a new key turns again */ focus?: Focus | null; onPick?: (hit: { mark?: string; iso?: string }) => void;
  /** turn slowly by itself until somebody touches it */ drift?: boolean; /** no night */ day?: boolean; label: string; className?: string; /** where to begin */ from?: [number, number];
};
const EMPTY: Mark[] = [];
const wrap = (x: number) => ((((x + 180) % 360) + 360) % 360) - 180;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.a11yMotion === "reduce";

/** The world as a ball of glass. Each country is a pane, lit by where the sun stands now. Turn it with a finger. */
export default function Globe({ marks = EMPTY, chosen = null, gold = null, lit = null, focus = null, onPick, drift = false, day = false, label, className = "", from = [20, 12] }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null), ball = useRef<World | null>(null), [state, setState] = useState<"wait" | "ready" | "failed">("wait");
  const v = useRef({ turn: from, zoom: 1, spin: 0, size: { w: 0, h: 0, dpr: 1 }, still: 0, touched: -1e9, fly: null as null | { from: [number, number]; to: [number, number]; z0: number; z1: number; t0: number; ms: number }, seen: true, frame: 0, last: 0, wasMoving: false });
  const still = useRef<{ key: string; lit: Set<string> | null; pic: HTMLCanvasElement } | null>(null);
  const what = useRef({ marks, chosen, gold, lit, drift, day, onPick });

  const scene = useCallback((now: number, moving: boolean): Scene => {
    const { turn, zoom, size } = v.current, w = what.current;
    return { turn, zoom, ...size, now: Date.now(), marks: w.marks, chosen: w.chosen, gold: w.gold, lit: w.lit, day: w.day, moving, beat: calm() ? -1 : (now / 2400) % 1, font: getComputedStyle(document.documentElement).getPropertyValue("--font-display") || "serif", cx: 0.5, cy: 0.5, r: Math.max(80, Math.min(size.w, size.h) / 2 - 14) };
  }, []);
  const wake = useCallback(() => {
    const s = v.current;
    if (s.frame || !s.seen || document.hidden) return;
    const tick = (now: number) => {
      s.frame = 0;
      const ctx = canvas.current?.getContext("2d"), dt = Math.min(60, now - s.last || 16), quiet = calm();
      if (!ctx || !ball.current || !s.size.w) return;
      let moving = false;
      if (s.fly) {
        // the clock starts with the first frame drawn: a slow device may draw it long after it was asked for
        if (s.fly.t0 < 0) s.fly.t0 = now;
        const t = quiet ? 1 : Math.max(0, Math.min(1, (now - s.fly.t0) / s.fly.ms)), e = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, dx = wrap(s.fly.to[0] - s.fly.from[0]);
        s.turn = [wrap(s.fly.from[0] + dx * e), s.fly.from[1] + (s.fly.to[1] - s.fly.from[1]) * e];
        s.zoom = s.fly.z0 + (s.fly.z1 - s.fly.z0) * e - Math.sin(Math.PI * t) * Math.min(0.35, (Math.abs(dx) / 180) * 0.6) * (s.zoom > 1.1 ? 1 : 0);
        moving = true; if (t >= 1) s.fly = null;
      } else if (Math.abs(s.spin) > 0.002) { s.turn = [wrap(s.turn[0] + s.spin * dt), s.turn[1]]; s.spin *= Math.pow(0.996, dt); moving = true; }
      else if (what.current.drift && !what.current.chosen && !quiet && now - s.touched > 5000) { s.turn = [wrap(s.turn[0] + dt * 0.0035), s.turn[1] + (12 - s.turn[1]) * 0.0004 * dt]; moving = true; }
      if (s.touched > now - 90) moving = true;
      const sc = scene(now, moving);
      if (moving) { ground(ctx, ball.current, sc); still.current = null; }
      else {
        // standing still, the ball is drawn once and kept; only the marks are drawn again
        const key = [sc.turn, sc.zoom, sc.w, sc.h, sc.dpr, sc.gold, sc.day, Math.floor(sc.now / 60_000)].join();
        if (still.current?.key !== key || still.current.lit !== sc.lit) {
          const pic = still.current?.pic ?? document.createElement("canvas"); pic.width = ctx.canvas.width; pic.height = ctx.canvas.height;
          const g = pic.getContext("2d"); if (g) { ground(g, ball.current, sc); still.current = { key, lit: sc.lit, pic }; }
        }
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height); if (still.current) ctx.drawImage(still.current.pic, 0, 0);
      }
      over(ctx, sc);
      s.last = now;
      const beating = !quiet && Boolean(what.current.chosen);
      if (moving || beating || s.wasMoving) { if (moving || s.wasMoving) s.frame = requestAnimationFrame(tick); else { clearTimeout(s.still); s.still = window.setTimeout(wake, 40); } }
      else if (what.current.drift && !what.current.chosen && !quiet) { clearTimeout(s.still); s.still = window.setTimeout(() => wake(), Math.max(200, 5050 - (now - s.touched))); }
      s.wasMoving = moving;
    };
    s.frame = requestAnimationFrame(tick);
  }, [scene]);

  useEffect(() => {
    let live = true; const s = v.current, c = canvas.current!;
    load().then((w) => { if (!live) return; ball.current = w; setState("ready"); wake(); }, () => live && setState("failed"));
    void document.fonts?.load(`400 24px ${getComputedStyle(document.documentElement).getPropertyValue("--font-display") || "serif"}`).then(wake, () => {});
    const fit = () => { const r = c.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); s.size = { w: r.width, h: r.height, dpr }; c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); wake(); };
    fit(); const ro = new ResizeObserver(fit); ro.observe(c);
    const io = new IntersectionObserver((l) => { s.seen = l[l.length - 1].isIntersecting; if (s.seen) wake(); }); io.observe(c);
    c.addEventListener("contextrestored", wake); document.addEventListener("visibilitychange", wake); const sunlight = setInterval(wake, 60_000);
    return () => { live = false; ro.disconnect(); io.disconnect(); c.removeEventListener("contextrestored", wake); document.removeEventListener("visibilitychange", wake); clearInterval(sunlight); clearTimeout(s.still); cancelAnimationFrame(s.frame); s.frame = 0; };
  }, [wake]);
  useEffect(() => { what.current = { marks, chosen, gold, lit, drift, day, onPick }; wake(); }, [marks, chosen, gold, lit, drift, day, onPick, wake]);
  useEffect(() => {
    if (!focus) return; const s = v.current, to: [number, number] = [focus.at[0], Math.max(-65, Math.min(65, focus.at[1]))], far = Math.hypot(wrap(to[0] - s.turn[0]), to[1] - s.turn[1]);
    s.spin = 0; s.fly = { from: s.turn, to, z0: s.zoom, z1: focus.zoom ?? 1, t0: -1, ms: Math.min(1900, 700 + far * 9) }; wake();
  }, [focus, wake]);

  useEffect(() => {
    const c = canvas.current!, s = v.current, held = new Map<number, [number, number]>();
    let start: { x: number; y: number; turn: [number, number]; zoom: number; gap: number } | null = null, moved = false, lastX = 0, lastT = 0;
    const spot = (e: PointerEvent): [number, number] => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const mid = () => { const p = [...held.values()]; return p.length > 1 ? [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2, Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1])] : [...p[0], 0]; };
    const begin = () => { if (!held.size) { start = null; return; } const [x, y, gap] = mid(); start = { x, y, turn: s.turn, zoom: s.zoom, gap }; };
    const down = (e: PointerEvent) => { held.set(e.pointerId, spot(e)); if (held.size === 1) moved = false; s.fly = null; s.spin = 0; s.touched = performance.now(); lastX = spot(e)[0]; lastT = e.timeStamp; begin(); };
    const move = (e: PointerEvent) => {
      if (!held.has(e.pointerId) || !start) return; held.set(e.pointerId, spot(e)); const [x, y, gap] = mid();
      if (!moved && Math.hypot(x - start.x, y - start.y) < 6 && !gap) return;
      if (!moved) { moved = true; try { c.setPointerCapture(e.pointerId); } catch { /* the finger has gone */ } }
      if (gap && start.gap) s.zoom = Math.min(6, Math.max(1, (start.zoom * gap) / start.gap));
      const k = 180 / Math.PI / (scene(0, true).r * s.zoom);
      s.turn = [wrap(start.turn[0] - (x - start.x) * k), Math.max(-75, Math.min(75, start.turn[1] + (y - start.y) * k))];
      const dt = Math.max(8, e.timeStamp - lastT); s.spin = -((x - lastX) * k) / dt; lastX = x; lastT = e.timeStamp; s.touched = performance.now(); wake();
    };
    const up = (e: PointerEvent) => {
      if (!held.delete(e.pointerId)) return;
      if (e.type === "pointerup" && !moved && ball.current) { const [x, y] = spot(e), ctx = c.getContext("2d"); if (ctx) { const hit = under(ctx, ball.current, scene(0, false), x, y); if (hit.mark || hit.iso) what.current.onPick?.(hit); } }
      if (!moved || calm() || e.timeStamp - lastT > 80) s.spin = 0; else s.spin = Math.max(-0.25, Math.min(0.25, s.spin));
      s.touched = performance.now(); begin(); wake();
    };
    const wheel = (e: WheelEvent) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); s.fly = null; s.zoom = Math.min(6, Math.max(1, s.zoom * Math.exp(-e.deltaY * 0.01))); s.touched = performance.now(); wake(); };
    const key = (e: KeyboardEvent) => { const d = 14 / s.zoom, m: Record<string, () => void> = { ArrowLeft: () => { s.turn = [wrap(s.turn[0] - d), s.turn[1]]; }, ArrowRight: () => { s.turn = [wrap(s.turn[0] + d), s.turn[1]]; }, ArrowUp: () => { s.turn = [s.turn[0], Math.min(75, s.turn[1] + d)]; }, ArrowDown: () => { s.turn = [s.turn[0], Math.max(-75, s.turn[1] - d)]; }, "+": () => { s.zoom = Math.min(6, s.zoom * 1.4); }, "=": () => { s.zoom = Math.min(6, s.zoom * 1.4); }, "-": () => { s.zoom = Math.max(1, s.zoom / 1.4); } }; if (m[e.key]) { e.preventDefault(); m[e.key](); s.fly = null; s.touched = performance.now(); wake(); } };
    c.addEventListener("pointerdown", down); c.addEventListener("pointermove", move); c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up); c.addEventListener("wheel", wheel, { passive: false }); c.addEventListener("keydown", key);
    return () => { c.removeEventListener("pointerdown", down); c.removeEventListener("pointermove", move); c.removeEventListener("pointerup", up); c.removeEventListener("pointercancel", up); c.removeEventListener("wheel", wheel); c.removeEventListener("keydown", key); };
  }, [scene, wake]);

  return (
    <div className={`globe ${className}`}>
      <canvas ref={canvas} tabIndex={0} role="img" aria-label={`${label} Arrow keys turn it, plus and minus bring it closer.`} data-ready={state === "ready" || undefined} />
      {state === "failed" && <p className="globe-wait" role="status">The globe needs a connection. Everything on it is in the list too.</p>}
    </div>
  );
}
