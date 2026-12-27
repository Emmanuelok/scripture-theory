"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Arch } from "@/components/ui/Glass";
import { aKind, kindOf } from "@/lib/place-kind";
import type { MapPlace } from "@/lib/server/bible/places";
import { cut, draw, MAKE, paint, placeUnder, tierFor, type Drawn, type Glass, type Pane, type Plate, type Scene, type View } from "./window";

export type Stop = { name: string; did: string; ref: string; href: string; text: string; x: number; y: number; slug?: string };
export type Journey = { id: string; title: string; who: string; glass: string; note?: string; stops: Stop[] };
export type Age = { id: string; title: string; when: string; points: { name: string; x: number; y: number }[] };

const KM = 111.32 * 1000; // metres in one degree at the equator
const lat = (y: number) => (Math.atan(Math.exp((-y / 1000) * (Math.PI / 180))) * 360) / Math.PI - 90;
function metres(a: Stop, b: Stop) {
  const [p, q] = [(lat(a.y) * Math.PI) / 180, (lat(b.y) * Math.PI) / 180], d = (((b.x - a.x) / 1000) * Math.PI) / 180;
  return 6_371_000 * Math.acos(Math.min(1, Math.sin(p) * Math.sin(q) + Math.cos(p) * Math.cos(q) * Math.cos(d)));
}
const distance = (m: number) => { const km = Math.round(m / 1000); return km < 1 ? "A short walk" : `${km.toLocaleString("en")} km, ${Math.round(km * 0.621).toLocaleString("en")} miles`; };
const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f’']/g, "");
const FRAMES: [string, number, number, number][] = [["The land", 35.25, 32.05, 3.4], ["Galilee", 35.52, 32.82, 0.72], ["Jerusalem and round about", 35.2, 31.8, 0.55], ["Egypt and Sinai", 33.2, 29.7, 7.5], ["Paul’s world", 26, 37.4, 26], ["All of it", 31.5, 33, 58]];
/** The edges of the glass: public/atlas/glass.json, `box`. */
const BOX = [-11000, -57908, 71000, -9037];
type Inside = { told: { title: string; href: string; name: string }[]; who: { s: string; n: string }[] };
const SURE = ["", "One suggestion among several.", "The likely site.", ""];
let asked: Promise<[Glass, MapPlace[]]> | null = null;

type At = { x: number; y: number };
function nearest(places: MapPlace[], { x, y }: At) {
  let best = -1, far = Infinity;
  places.forEach((p, i) => { const d = (p[3] - x) ** 2 + (p[4] - y) ** 2; if (p[5] && d < far) { far = d; best = i; } });
  return best;
}
/** Which panes are lit: a journey's stops, one age's places, or everywhere one book goes. */
function litBy(places: MapPlace[] | null, stops: At[] | null, points: At[] | null, book: number | null) {
  if (!places) return null;
  if (stops) return new Set(stops.flatMap((s) => [nearest(places, s), ...places.flatMap((p, i) => (p[5] && Math.hypot(p[3] - s.x, p[4] - s.y) < 14 ? [i] : []))]));
  if (points) return new Set(points.map((p) => nearest(places, p)));
  if (book !== null) return new Set(places.flatMap((p, i) => (p[7].includes(book) ? [i] : [])));
  return null;
}

/** The Bible lands as one window. Every place in it has the glass around it; a journey lights its road, stop by stop. */
export default function Atlas({ journeys, ages }: { journeys: Journey[]; ages: Age[] }) {
  const canvas = useRef<HTMLCanvasElement>(null), wrap = useRef<HTMLDivElement>(null);
  const drawn = useRef<Drawn | null>(null), view = useRef<View>({ x: 35250, y: -33500, k: 0.02 }), size = useRef({ w: 0, h: 0, dpr: 1 }), frame = useRef(0), flight = useRef(0), fetching = useRef(new Set<number>()), plate = useRef<Plate | null>(null), moving = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [places, setPlaces] = useState<MapPlace[] | null>(null), [failed, setFailed] = useState(false);
  const [chosen, setChosen] = useState(-1), [walk, setWalk] = useState<{ id: string; at: number } | null>(null), [age, setAge] = useState<string | null>(null), [book, setBook] = useState<number | null>(null), [q, setQ] = useState(""), [inside, setInside] = useState<(Inside & { of: string }) | null>(null);
  const journey = journeys.find((j) => j.id === walk?.id), stop = journey?.stops[walk?.at ?? 0], era = ages.find((a) => a.id === age);
  const lit = useMemo(() => litBy(places, journeys.find((j) => j.id === walk?.id)?.stops ?? null, ages.find((a) => a.id === age)?.points ?? null, book), [places, journeys, ages, walk?.id, age, book]);
  const scene = useRef<Omit<Scene, "view" | "w" | "h" | "dpr">>({ places: [], lit: null, chosen: -1, route: [], step: 0, fonts: { display: "serif", sans: "sans-serif" } });
  const full = useCallback((): Scene => ({ ...scene.current, view: view.current, ...size.current }), []);

  const again = useRef(() => {});
  const redraw = useCallback(() => {
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const ctx = canvas.current?.getContext("2d"), d = drawn.current;
      if (!ctx || !d || !size.current.w) return;
      const want = tierFor(view.current.k);
      if (want > 0 && !d.tiers[want] && !fetching.current.has(want)) {
        fetching.current.add(want);
        fetch(`/atlas/glass-${want === 1 ? "near" : "close"}.json?v=${MAKE}`).then((r) => r.json()).then((p: Pane[]) => { d.tiers[want] = cut(p, d.land); again.current(); }).catch(() => fetching.current.delete(want));
      }
      plate.current ??= { canvas: document.createElement("canvas"), made: "", view: { x: 0, y: 0, k: 1 }, lit: null };
      paint(ctx, d, full(), plate.current, moving.current !== null);
    });
  }, [full]);
  useEffect(() => { again.current = redraw; }, [redraw]);
  /** The next frame of a movement; a moment after the last one the glass is cut afresh, sharp. */
  const slide = useCallback(() => {
    if (moving.current) clearTimeout(moving.current);
    moving.current = setTimeout(() => { moving.current = null; redraw(); }, 160);
    redraw();
  }, [redraw]);
  const hold = useCallback((v: View): View => { const { w, h } = size.current, [x0, y0, x1, y1] = BOX, k = Math.min(9, Math.max(w / (x1 - x0), h / (y1 - y0), v.k)), a = w / 2 / k, b = h / 2 / k; return { k, x: Math.min(x1 - a, Math.max(x0 + a, v.x)), y: Math.min(y1 - b, Math.max(y0 + b, v.y)) }; }, []);
  const go = useCallback((to: View, ms = 1500) => {
    cancelAnimationFrame(flight.current);
    const from = view.current, end = hold(to), far = Math.hypot(end.x - from.x, end.y - from.y);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.a11yMotion === "reduce") { view.current = end; redraw(); return; }
    // rise over long roads and come down on the next town
    const wide = Math.min(from.k, end.k, (size.current.w * 0.62) / Math.max(far, 1)), dip = Math.min(0, Math.log(wide) - (Math.log(from.k) + Math.log(end.k)) / 2);
    let t0 = -1; // the clock starts with the first frame drawn, however late that is
    const tick = (now: number) => {
      if (t0 < 0) t0 = now;
      const t = Math.min(1, (now - t0) / ms), e = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      view.current = hold({ x: from.x + (end.x - from.x) * e, y: from.y + (end.y - from.y) * e, k: Math.exp(Math.log(from.k) + (Math.log(end.k) - Math.log(from.k)) * e + dip * Math.sin(Math.PI * t)) });
      slide();
      if (t < 1) flight.current = requestAnimationFrame(tick);
    };
    flight.current = requestAnimationFrame(tick);
  }, [hold, redraw, slide]);
  const show = useCallback((lon: number, la: number, degrees: number, ms?: number) => go({ x: lon * 1000, y: -Math.log(Math.tan(Math.PI / 4 + (la * Math.PI) / 360)) * (180 / Math.PI) * 1000, k: Math.min(size.current.w, size.current.h * 1.25) / (degrees * 1000) }, ms), [go]);
  const fit = useCallback((pts: { x: number; y: number }[], least = 700) => {
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y), [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    go({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, k: Math.min((size.current.w * 0.78) / Math.max(least, x1 - x0), (size.current.h * 0.66) / Math.max(least, y1 - y0)) });
  }, [go]);

  /* the glass, the places, the size of the window */
  useEffect(() => {
    let live = true;
    const css = getComputedStyle(document.documentElement);
    scene.current.fonts = { display: css.getPropertyValue("--font-display") || "serif", sans: css.getPropertyValue("--font-sans") || "sans-serif" };
    asked ??= Promise.all([fetch(`/atlas/glass.json?v=${MAKE}`).then((r) => r.json() as Promise<Glass>), fetch(`/api/bible/places?v=${MAKE}`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<MapPlace[]>; })]);
    asked.then(([g, p]) => {
      if (!live) return;
      drawn.current = draw(g); scene.current.places = p; setPlaces(p);
      void document.fonts?.load(`400 20px ${scene.current.fonts.display}`).then(redraw, redraw);
      const want = new URLSearchParams(location.search), at = p.findIndex((x) => x[0] === want.get("place")), b = Number(want.get("book") ?? -1), j = want.get("walk");
      if (j && journeys.some((x) => x.id === j)) setWalk({ id: j, at: 0 });
      else if (at >= 0) setChosen(at);
      else if (want.get("book") && b >= 0 && b < 66) setBook(b);
      else show(35.25, 32.05, 3.4, 2600);
    }).catch(() => { asked = null; if (live) setFailed(true); });
    const box = wrap.current!, fitTo = () => {
      const r = box.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), c = canvas.current!;
      const first = !size.current.w;
      size.current = { w: r.width, h: r.height, dpr }; c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr);
      if (first) view.current = { x: 31500, y: -34500, k: Math.max(r.width / 58000, r.height / 44000) };
      view.current = hold(view.current); redraw();
    };
    fitTo();
    const seen = new ResizeObserver(fitTo); seen.observe(box);
    return () => { live = false; seen.disconnect(); cancelAnimationFrame(frame.current); cancelAnimationFrame(flight.current); frame.current = 0; if (moving.current) clearTimeout(moving.current); moving.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* what is lit, and where the eye goes */
  useEffect(() => { scene.current = { ...scene.current, lit, chosen, route: journey?.stops ?? [], step: walk?.at ?? 0 }; redraw(); }, [lit, chosen, journey, walk, redraw]);
  useEffect(() => { if (chosen >= 0 && places?.[chosen]?.[5]) { const p = places[chosen]; go({ x: p[3], y: p[4], k: Math.max(view.current.k, /region|sea|water|river/.test(p[2]) ? 0.09 : 0.3) }); } }, [chosen, places, go]);
  useEffect(() => {
    if (!journey || !places) return;
    const at = walk!.at, here = journey.stops[at], back = journey.stops[at - 1];
    if (!at) fit(journey.stops); else {
      // far from the land the glass is wide, so the window opens wider there
      const wide = here.x < 34000 || here.x > 36600 || here.y < -34600 || here.y > -31200;
      fit([here, back], Math.max(wide ? 4200 : 900, 0));
    }
  }, [journey, walk, places, fit]);
  useEffect(() => { if (era && places) fit(era.points); }, [era, places, fit]);
  useEffect(() => { if (book !== null && places) { const l = places.filter((p) => p[5] && p[7].includes(book)); if (l.length) fit(l.map((p) => ({ x: p[3], y: p[4] }))); } }, [book, places, fit]);

  const slug = chosen >= 0 ? places?.[chosen]?.[0] : undefined;
  useEffect(() => {
    if (!slug) return;
    const stop = new AbortController();
    fetch(`/api/bible/places?of=${slug}`, { signal: stop.signal }).then((r) => (r.ok ? (r.json() as Promise<Inside>) : null)).then((r) => { if (r) setInside({ ...r, of: slug }); }).catch(() => {});
    return () => stop.abort();
  }, [slug]);
  // on a phone the map sits above the words: bring it into view when something on it is picked
  const top = useRef<HTMLDivElement>(null), on = walk?.id ?? slug ?? age ?? "";
  useEffect(() => { const e = top.current; if (on && e && e.getBoundingClientRect().top < 0) e.scrollIntoView({ block: "start" }); }, [on]);

  /* fingers, mouse, wheel and keys */
  useEffect(() => {
    const c = canvas.current!, held = new Map<number, [number, number]>();
    let start: { x: number; y: number; t: number; v: View; gap: number; mid: [number, number] } | null = null, moved = false, lastTap = 0;
    const spot = (e: PointerEvent): [number, number] => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const begin = () => { const p = [...held.values()], mid: [number, number] = p.length > 1 ? [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2] : p[0]; start = p.length ? { x: mid[0], y: mid[1], t: performance.now(), v: view.current, gap: p.length > 1 ? Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) : 0, mid } : null; };
    const zoomAt = (X: number, Y: number, k: number, v = view.current) => { const { w, h } = size.current, ux = (X - w / 2) / v.k + v.x, uy = (Y - h / 2) / v.k + v.y, n = hold({ ...v, k }).k; return hold({ k: n, x: ux - (X - w / 2) / n, y: uy - (Y - h / 2) / n }); };
    const down = (e: PointerEvent) => { cancelAnimationFrame(flight.current); c.setPointerCapture(e.pointerId); held.set(e.pointerId, spot(e)); if (held.size === 1) moved = false; begin(); };
    const move = (e: PointerEvent) => {
      if (!held.has(e.pointerId) || !start) return;
      held.set(e.pointerId, spot(e));
      const p = [...held.values()], mid = p.length > 1 ? [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2] : p[0];
      if (Math.hypot(mid[0] - start.x, mid[1] - start.y) > 6 || p.length > 1) moved = true;
      if (!moved) return;
      let v = start.v;
      if (p.length > 1 && start.gap) v = zoomAt(start.x, start.y, (start.v.k * Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1])) / start.gap, start.v);
      view.current = hold({ k: v.k, x: v.x - (mid[0] - start.x) / v.k, y: v.y - (mid[1] - start.y) / v.k }); slide();
    };
    const up = (e: PointerEvent) => {
      if (!held.delete(e.pointerId)) return;
      if (!moved && start && e.type === "pointerup" && performance.now() - start.t < 500) {
        const [X, Y] = spot(e), ctx = c.getContext("2d");
        if (performance.now() - lastTap < 320) { go(zoomAt(X, Y, view.current.k * 2.4), 420); lastTap = 0; }
        else if (ctx && drawn.current) { lastTap = performance.now(); const hit = placeUnder(ctx, drawn.current, full(), X, Y); if (hit >= 0 && !scene.current.route.length) setChosen(hit); redraw(); }
      }
      begin();
    };
    const wheel = (e: WheelEvent) => { if (!e.ctrlKey && !e.metaKey && document.activeElement !== c && !c.matches(":hover")) return; e.preventDefault(); cancelAnimationFrame(flight.current); const [X, Y] = spot(e as unknown as PointerEvent); view.current = zoomAt(X, Y, view.current.k * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016))); slide(); };
    const key = (e: KeyboardEvent) => { const v = view.current, s = 90 / v.k, m: Record<string, View> = { ArrowLeft: { ...v, x: v.x - s }, ArrowRight: { ...v, x: v.x + s }, ArrowUp: { ...v, y: v.y - s }, ArrowDown: { ...v, y: v.y + s }, "+": { ...v, k: v.k * 1.5 }, "=": { ...v, k: v.k * 1.5 }, "-": { ...v, k: v.k / 1.5 } }; if (m[e.key]) { e.preventDefault(); go(m[e.key], 260); } };
    c.addEventListener("pointerdown", down); c.addEventListener("pointermove", move); c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up); c.addEventListener("wheel", wheel, { passive: false }); c.addEventListener("keydown", key);
    return () => { c.removeEventListener("pointerdown", down); c.removeEventListener("pointermove", move); c.removeEventListener("pointerup", up); c.removeEventListener("pointercancel", up); c.removeEventListener("wheel", wheel); c.removeEventListener("keydown", key); };
  }, [full, go, hold, redraw, slide]);

  const hits = useMemo(() => { const f = fold(q.trim()); return f && places ? places.map((p, i) => [p, i] as const).filter(([p]) => fold(`${p[1]} ${p[8]}`).includes(f)).sort((a, b) => Number(fold(b[0][1]).startsWith(f)) - Number(fold(a[0][1]).startsWith(f)) || b[0][6] - a[0][6]).slice(0, 7) : []; }, [q, places]);
  const clear = () => { setWalk(null); setAge(null); setBook(null); setChosen(-1); };
  const pick = (i: number) => { setWalk(null); setAge(null); setBook(null); setQ(""); setChosen(i); };
  const place = chosen >= 0 ? places?.[chosen] : undefined, back = journey && walk && walk.at > 0 ? journey.stops[walk.at - 1] : null, leg = back && stop ? metres(back, stop) : 0;
  const step = (n: number) => { if (journey && walk) setWalk({ id: walk.id, at: Math.min(journey.stops.length - 1, Math.max(0, walk.at + n)) }); };

  return (
    <div ref={top} className="atlas nave" data-theme="dark" data-on={journey || place ? true : undefined}>
      <div ref={wrap} className="atlas-map">
        <canvas ref={canvas} tabIndex={0} role="img" aria-label="Map of the Bible lands. Arrow keys move it, plus and minus bring it closer. Every place is also in the search and on its own page." />
        {!places && <p className="atlas-wait" role="status">{failed ? "The map needs a connection. Try again in a moment." : "Setting the glass"}</p>}
        <div className="atlas-zoom">
          <button type="button" aria-label="Closer" onClick={() => go({ ...view.current, k: view.current.k * 1.9 }, 420)}>+</button>
          <button type="button" aria-label="Further" onClick={() => go({ ...view.current, k: view.current.k / 1.9 }, 420)}>−</button>
        </div>
      </div>

      <div className="atlas-panel">
        {(journey || place) && <h1 className="sr-only">The Bible atlas</h1>}
        {journey && stop && walk ? (
          <section aria-label={journey.title}>
            <button type="button" className="atlas-back" onClick={clear}><span aria-hidden>←</span> All journeys</button>
            <p className="mt-1 text-lg text-white/80">{journey.title}</p>
            <div className="atlas-steps">
              <button type="button" className="btn btn-outline" disabled={!walk.at} onClick={() => step(-1)}>Back</button>
              <span className="tabular text-lg text-white/80">{walk.at + 1} of {journey.stops.length}</span>
              {walk.at < journey.stops.length - 1 ? <button type="button" className="btn btn-primary" onClick={() => step(1)}>Next stop</button> : <button type="button" className="btn btn-primary" onClick={() => setWalk({ id: walk.id, at: 0 })}>Walk it again</button>}
            </div>
            <div aria-live="polite">
              <h2 className="atlas-place">{stop.name}</h2>
              <p className="mt-2 text-xl leading-snug text-white">{stop.did}</p>
              {leg > 0 && <p className="mt-3 text-base text-[rgb(var(--gold))]">{distance(leg)} from {back!.name}{leg > 30_000 && leg < 1_600_000 && !/^(paul|rome)/.test(journey.id) ? `, about ${Math.max(2, Math.round(leg / 30_000))} days on foot` : ""}, in a straight line.</p>}
              <blockquote className="mt-5 font-serif text-[1.3rem] leading-relaxed text-white">{stop.text}</blockquote>
              <p className="mt-1.5"><Link href={stop.href} className="link-underline text-base text-[rgb(var(--gold))]">{stop.ref}</Link></p>
            </div>
            {stop.slug && <p className="mt-5"><Link href={`/places/${stop.slug}`} className="link-underline text-lg text-white">Everything about {stop.name}</Link></p>}
            {journey.note && <p className="mt-4 text-base leading-relaxed text-white/75">{journey.note}</p>}
          </section>
        ) : place ? (
          <section aria-label={place[1]} aria-live="polite">
            <button type="button" className="atlas-back" onClick={clear}><span aria-hidden>←</span> Back to the atlas</button>
            <h2 className="atlas-place">{place[1]}</h2>
            <p className="mt-2 text-xl leading-snug text-white">{aKind(place[2])}, named in {place[6].toLocaleString("en")} {place[6] === 1 ? "verse" : "verses"}.{place[8] ? ` Today: ${place[8]}.` : ""}</p>
            {place[5] ? SURE[place[5]] && <p className="mt-2 text-base text-[rgb(var(--gold))]">{SURE[place[5]]}</p> : <p className="mt-2 text-base text-[rgb(var(--gold))]">Nobody knows where it stood, so the map can’t show it.</p>}
            <p className="mt-5"><Link href={`/places/${place[0]}`} className="btn btn-primary">Every verse about it</Link></p>
            {inside?.of === place[0] && (
              <>
                {inside.told.length > 0 && <><h3 className="atlas-sub">What happened here</h3><ul className="atlas-told">{inside.told.map((t, i) => <li key={i}><Link href={t.href}><b>{t.title}</b> <span>{t.name}</span></Link></li>)}</ul></>}
                {inside.who.length > 0 && <><h3 className="atlas-sub">People named with this place</h3><ul className="atlas-who">{inside.who.map((p) => <li key={p.s}><Link href={`/people/${p.s}`}><Arch name={p.s === "jesus" ? "jesus" : `who/${p.s}`} /><span>{p.n}</span></Link></li>)}</ul></>}
              </>
            )}
          </section>
        ) : (
          <section aria-label="The atlas">
            <h1 className="atlas-title">The Bible atlas</h1>
            <p className="mt-3 text-lg leading-snug text-white/85">{places ? places.length.toLocaleString("en") : "Every"} places, each with its own glass. Tap one, or walk a journey.</p>
            <div className="relative mt-5">
              <input className="search-box !min-h-[3.4rem] !px-4" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && hits[0]) pick(hits[0][1]); }} placeholder="Find a place" aria-label="Find a place" autoComplete="off" spellCheck={false} />
              {hits.length > 0 && <ul className="related-list">{hits.map(([p, i]) => <li key={p[0]}><button type="button" className="w-full text-start" onClick={() => pick(i)}><b>{p[1]}</b> <span>{kindOf(p[2])}, {p[6]} {p[6] === 1 ? "verse" : "verses"}</span></button></li>)}</ul>}
            </div>
            <ul className="atlas-journeys" aria-label="Journeys">
              {journeys.map((j) => <li key={j.id}><button type="button" onClick={() => { clear(); setWalk({ id: j.id, at: 0 }); }}><Arch name={j.glass} /><span><b>{j.title}</b><span>{j.who}</span></span></button></li>)}
            </ul>
            <h2 className="atlas-sub">Show one time in history</h2>
            <div className="mt-3 flex flex-wrap gap-2">{ages.map((a) => <button key={a.id} type="button" aria-pressed={age === a.id} className={`chip h-11 ${age === a.id ? "chip-active" : ""}`} onClick={() => { setBook(null); setAge(age === a.id ? null : a.id); }}>{a.title}</button>)}</div>
            <h2 className="atlas-sub">Look at</h2>
            <div className="mt-3 flex flex-wrap gap-2">{FRAMES.map(([n, x, y, d]) => <button key={n} type="button" className="chip h-11" onClick={() => show(x, y, d)}>{n}</button>)}</div>
            {book !== null && <p className="mt-5"><button type="button" className="btn btn-outline" onClick={() => setBook(null)}>Light the whole map again</button></p>}
          </section>
        )}
      </div>
    </div>
  );
}
