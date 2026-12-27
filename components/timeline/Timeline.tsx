"use client";

import Link from "next/link";
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AFTER, along, BEFORE, eraAt, ERAS, find, HI, lastEvent, living, LO, MOMENTS, readYear, rows, sayYear, sayYears, sentence, SPANS, whenOf, yearAt, type At, type Lane, type Span } from "@/lib/timeline";
import { ERA_WINDOW } from "@/lib/pictures";
import { glass } from "@/lib/windows";
import { nested } from "@/lib/quote";
import { referenceHref } from "@/lib/reference";

/* ──────────────────────────────────────────────────────────────────
   The years of the Bible as one long window. The strip slides under a
   gold line; the year on the line is the year you are in, and every
   pane that year touches is lit. Slide it, press a pane, search, step
   from event to event, or let it play.
────────────────────────────────────────────────────────────────── */

const ZOOMS = [0.6, 1, 1.8, 3.2, 5.5, 9, 15], SIDE = 210, ROW = 34;
/* rulers who never share the same years share a lane, so no part of the window stands empty for long */
const HERE = new Set(["hiram", "shishak", "ben-hadad", "hazael", "tiglath-pileser", "shalmaneser", "sargon", "sennacherib", "esarhaddon", "necho", "herod-great", "antipas", "agrippa", "pilate"]);
type LaneOf = { id: string; has: (s: Span) => boolean; name: (y: number) => string; gap?: number };
const LANES: LaneOf[] = [
  { id: "throne", has: (s) => ["judge", "both", "judah"].includes(s.lane) || (s.lane === "ruler" && !HERE.has(s.id)), name: (y) => (y < -1050 ? "Judges" : y < -930 ? "Kings of all Israel" : y < -605 ? "Kings of Judah" : y < -586 ? "Kings of Judah and of Babylon" : y < -539 ? "Kings of Babylon" : y < -331 ? "Kings of Persia" : y < -63 ? "Greek kings" : "Emperors of Rome") },
  { id: "other", has: (s) => s.lane === "israel" || (s.lane === "ruler" && HERE.has(s.id)), name: (y) => (y < -930 ? "Other kings" : y < -722 ? "Kings of Israel, and of other countries" : y < -63 ? "Kings of other countries" : "Rulers in the land of Israel") },
  { id: "power", has: (s) => s.lane === "power", name: () => "The strongest country" },
  { id: "book", has: (s) => s.lane === "book", name: () => "The book that tells it", gap: 1 },
  { id: "people", has: (s) => ["prophet", "person", "jesus"].includes(s.lane), name: (y) => (y < -930 || y > -430 ? "People" : "Prophets and other people"), gap: 3 },
];
const LAID = LANES.map((l) => rows(SPANS.filter(l.has), l.gap));
/** A lane is only as deep as the years in view need. */
const deep = (laid: { s: Span; row: number }[], y: number, half: number) => Math.max(1, ...laid.filter(({ s }) => s.to >= y - half && s.from <= y + half).map((l) => l.row + 1));
const GLASS: Record<Lane, string[]> = {
  power: ["#8a3b22", "#6b2f57", "#1f5f73"], ruler: ["#5c4a8f", "#7a3b52", "#3f5b8c"], both: ["#c98a1b"], judah: ["#1b4f9c"], israel: ["#2b6b45"], judge: ["#a8531f", "#8a6a1c"],
  prophet: ["#5a4bb0", "#2b7f86", "#8a3f78", "#4b6fb8"], person: ["#a33a2a", "#3f7f3f", "#b0641f", "#2f6f8f", "#7d4a9a"], jesus: ["#ffc53a"], book: ["#6e5a33", "#50633a", "#75443a"],
};
/* the Bible's own word on each king */
const DID = { right: { colour: "#e0a22a", say: "The Bible says that he did what was right." }, evil: { colour: "", say: "The Bible says that he did evil." }, mixed: { colour: "#8d7a45", say: "The Bible tells of both good and evil in his life." } };

type Pick = { kind: "span"; i: number } | { kind: "moment"; i: number } | null;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.a11yMotion === "reduce";
const index = new Map(SPANS.map((s, i) => [s.id, i]));

export default function Timeline() {
  const strip = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null), panes = useRef<(HTMLElement | null)[]>([]);
  const [half, setHalf] = useState(60), [z, setZ] = useState(3), k = ZOOMS[z], [at, setAt] = useState<At>({ y: -1000 }), [pick, setPick] = useState<Pick>(null), [play, setPlay] = useState(false), [words, setWords] = useState("");
  const now = useRef<At>({ y: -1000 }), ready = useRef(false), scale = useRef(k), goal = useRef<number | null>(null);
  useLayoutEffect(() => { scale.current = k; }, [k]);

  const x = useCallback((a: At) => ("y" in a ? SIDE * BEFORE.length + (along(a.y) + 0.5) * scale.current : "before" in a ? (a.before + 0.5) * SIDE : SIDE * BEFORE.length + (along(HI) + 1) * scale.current + (a.after + 0.5) * SIDE), []);
  const read = useCallback((px: number): At => {
    const a = SIDE * BEFORE.length, b = a + (along(HI) + 1) * scale.current;
    return px < a ? { before: Math.max(0, Math.floor(px / SIDE)) } : px >= b ? { after: Math.min(AFTER.length - 1, Math.floor((px - b) / SIDE)) } : { y: yearAt(Math.min(along(HI), Math.max(0, Math.floor((px - a) / scale.current)))) };
  }, []);
  /** Slides the strip until this year stands on the line. */
  const go = useCallback((a: At, quick = false) => {
    const el = strip.current; if (!el) return; const to = x(a), far = Math.abs(el.scrollLeft - to);
    goal.current = to; now.current = a; setAt(a);
    el.scrollTo({ left: to, behavior: quick || calm() || far > 6000 ? "auto" : "smooth" });
  }, [x]);
  const choose = useCallback((p: NonNullable<Pick>, quick = false) => {
    setPick(p);
    if (p.kind === "moment") return go({ y: MOMENTS[p.i].y }, quick);
    const s = SPANS[p.i], y = "y" in now.current ? now.current.y : null;
    if (y === null || y < s.from || y > s.to) go({ y: yearAt((along(s.from) + along(s.to)) / 2) }, quick);
  }, [go]);

  /* sliding */
  useEffect(() => {
    const el = strip.current!; let frame = 0;
    const slide = () => {
      frame = 0; const px = el.scrollLeft;
      if (goal.current !== null) { if (Math.abs(px - goal.current) < 2) goal.current = null; return; }
      const a = read(px), b = now.current;
      if (JSON.stringify(a) !== JSON.stringify(b)) { now.current = a; setAt(a); setPick(null); }
    };
    const on = () => { frame ||= requestAnimationFrame(slide); }, free = () => { goal.current = null; setPlay(false); };
    el.addEventListener("scroll", on, { passive: true }); el.addEventListener("scrollend", on); el.addEventListener("touchstart", free, { passive: true }); el.addEventListener("wheel", free, { passive: true });
    /* a mouse drags it as a finger does */
    let from: { x: number; left: number; moved: boolean } | null = null;
    const down = (e: PointerEvent) => { if (e.pointerType !== "mouse" || e.button) return; free(); from = { x: e.clientX, left: el.scrollLeft, moved: false }; };
    const move = (e: PointerEvent) => { if (!from) return; if (!from.moved && Math.abs(e.clientX - from.x) < 5) return; from.moved = true; el.classList.add("is-held"); el.scrollLeft = from.left - (e.clientX - from.x); };
    const up = () => { const was = from; from = null; el.classList.remove("is-held"); if (was?.moved) window.addEventListener("click", (e) => { e.stopPropagation(); e.preventDefault(); }, { capture: true, once: true }); };
    el.addEventListener("pointerdown", down); window.addEventListener("pointermove", move); window.addEventListener("pointerup", up);
    return () => { cancelAnimationFrame(frame); el.removeEventListener("scroll", on); el.removeEventListener("scrollend", on); el.removeEventListener("touchstart", free); el.removeEventListener("wheel", free); el.removeEventListener("pointerdown", down); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
  }, [read]);
  /* a new zoom, or a window of a new width, keeps its year on the line */
  useLayoutEffect(() => { const el = strip.current!; const hold = () => { goal.current = null; el.scrollLeft = x(now.current); setHalf(el.clientWidth / 2 / k); }; hold(); const ro = new ResizeObserver(hold); ro.observe(el); return () => ro.disconnect(); }, [k, x]);
  /* the address can name a year: /timeline#year-701 */
  useEffect(() => {
    const ask = () => { const m = /^#year(-?\d{1,4})$/.exec(location.hash); if (!m) return; const y = Math.max(LO, Math.min(HI, Number(m[1]) || 1)); setPick(null); go({ y }, !ready.current); if (ready.current) document.getElementById("strip")?.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" }); };
    const who = new URLSearchParams(location.search).get("who"), i = who ? SPANS.findIndex((s) => s.id === who || s.person === who) : -1;
    if (i >= 0) choose({ kind: "span", i }, true); else ask();
    ready.current = true; window.addEventListener("hashchange", ask); return () => window.removeEventListener("hashchange", ask);
  }, [choose, go]);

  /* a wide window shows the years larger */
  useEffect(() => { if (innerWidth >= 1100) setZ(4); }, []);

  /* light in every pane the year touches */
  useEffect(() => { const y = "y" in at ? at.y : null; SPANS.forEach((s, i) => panes.current[i]?.classList.toggle("is-lit", y !== null && s.from <= y && y <= s.to)); }, [at]);

  /* stepping and playing */
  const y = "y" in at ? at.y : null, near = y === null ? ("before" in at ? -1 : MOMENTS.length) : pick?.kind === "moment" ? pick.i : lastEvent(y);
  const step = useCallback((d: 1 | -1) => {
    const a = now.current;
    if ("before" in a) { if (d < 0) return a.before > 0 ? go({ before: a.before - 1 }) : undefined; return a.before < BEFORE.length - 1 ? go({ before: a.before + 1 }) : choose({ kind: "moment", i: 0 }); }
    if ("after" in a) { if (d > 0) return a.after < AFTER.length - 1 ? go({ after: a.after + 1 }) : setPlay(false); return a.after > 0 ? go({ after: a.after - 1 }) : choose({ kind: "moment", i: MOMENTS.length - 1 }); }
    const here = pick?.kind === "moment" ? pick.i : null, i = here !== null ? here + d : d > 0 ? MOMENTS.findIndex((m) => m.y > a.y) : MOMENTS.findLastIndex((m) => m.y < a.y);
    if (i >= MOMENTS.length || (i < 0 && d > 0)) { setPick(null); return go({ after: 0 }); }
    if (i < 0) { setPick(null); return go({ before: BEFORE.length - 1 }); }
    choose({ kind: "moment", i });
  }, [choose, go, pick]);
  const next = useRef(step); useEffect(() => { next.current = step; }, [step]);
  useEffect(() => { if (!play) return; const t = setInterval(() => next.current(1), 5200); return () => clearInterval(t); }, [play]);

  const lit = useMemo(() => (y === null ? [] : living(y)), [y]), says = useMemo(() => (y === null ? [] : sentence(y)), [y]);
  const side = "before" in at ? BEFORE[at.before] : "after" in at ? AFTER[at.after] : null;
  const era = y === null ? ERAS.find((e) => e.id === ("before" in at ? "creation" : "until-He-comes"))! : eraAt(y);
  const picture = side ? side.glass : ERA_WINDOW[era.id];
  const big = side ? side.name : sayYear(y!);
  const found = words ? find(words) : [], typed = readYear(words);
  const take = useCallback((p: { kind: "span" | "moment"; i: number }) => { setWords(""); setPlay(false); choose(p); }, [choose]);

  const span = pick?.kind === "span" ? SPANS[pick.i] : null, moment = span || y === null ? null : MOMENTS[near];
  const total = `calc(${SIDE * (BEFORE.length + AFTER.length)}px + ${along(HI) + 1} * var(--k) * 1px)`;

  return (
    <div className="tl nave" data-theme="dark">
      <div className="tl-top">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={picture} src={glass(picture)} alt="" width={600} height={800} className="arch tl-window" />
        <div className="tl-say">
          <h1>Bible timeline</h1>
          <p className={`tl-year ${side ? "is-name" : ""}`}>{big}</p>
          <p className="tl-now">{side ? side.what : says.slice(0, 4).join(" ")}</p>
        </div>
      </div>

      <div className="tl-card" aria-live="polite">
          {span ? <SpanCard s={span} /> : side ? <Words words={side.words} refer={side.ref} /> : moment ? (
            <Words title={moment.what} when={whenOf(moment)} words={moment.words} refer={moment.ref}>{moment.place && <Link href={`/places/${moment.place}`} className="link-underline">See the place on the map</Link>}</Words>
          ) : null}
      </div>

      <div className="tl-bar" id="strip">
        <div className="tl-steps">
          <button type="button" className="tl-key" onClick={() => { setPlay(false); step(-1); }} aria-label="The event before"><Arrow back /></button>
          <button type="button" className="btn btn-primary" aria-pressed={play} onClick={() => { if (!play) step(1); setPlay(!play); }}>{play ? "Stop" : "Play"}</button>
          <button type="button" className="tl-key" onClick={() => { setPlay(false); step(1); }} aria-label="The next event"><Arrow /></button>
        </div>
        <form role="search" className="tl-find" onSubmit={(e) => { e.preventDefault(); if (typed !== null) { setWords(""); setPick(null); setPlay(false); go({ y: typed }); } else if (found[0]) take(found[0]); }}>
          <label className="sr-only" htmlFor="tl-words">Find a person, an event or a year</label>
          <input id="tl-words" type="search" className="input" placeholder="Find a person, an event or a year" autoComplete="off" value={words} onChange={(e) => setWords(e.target.value)} />
          {words.length > 1 && (
            <ul className="tl-found">
              {typed !== null && <li><button type="submit"><b>{sayYear(typed)}</b><span>Go to this year</span></button></li>}
              {found.map((f) => <li key={`${f.kind}${f.i}`}><button type="button" onClick={() => take(f)}><b>{f.name}</b><span>{f.when}</span></button></li>)}
              {typed === null && !found.length && <li className="tl-none">Nothing found. Try a name such as Esther, or a year such as 701 BC.</li>}
            </ul>
          )}
        </form>
        <div className="tl-steps">
          <button type="button" className="tl-key" disabled={z === 0} onClick={() => setZ(z - 1)} aria-label="Show more years"><b>−</b></button>
          <button type="button" className="tl-key" disabled={z === ZOOMS.length - 1} onClick={() => setZ(z + 1)} aria-label="Show fewer years"><b>+</b></button>
        </div>
      </div>

      <div className="tl-frame">
        <div ref={strip} className="tl-strip" style={{ "--k": k } as React.CSSProperties}>
          {/* the same things are in the lists below, so readers that speak the page skip the drawing */}
          <div ref={track} className="tl-track" aria-hidden style={{ width: total }}>
            <div className="tl-ruler">
              {BEFORE.map((b, i) => <span key={b.id} className="tl-side" style={{ left: i * SIDE, width: SIDE }}>{i === 0 ? "No dates are given" : ""}</span>)}
              {Array.from({ length: (HI - LO) / 10 + 1 }, (_, i) => LO + i * 10).filter((n) => n % (k < 1.5 ? 200 : k < 4 ? 100 : k < 8 ? 50 : 10) === 0).map((n) => { const v = n === 0 ? 1 : n; return <span key={n} className="tl-tick" style={{ left: `calc(${SIDE * BEFORE.length}px + ${along(v)} * var(--k) * 1px)` }}>{sayYear(v)}</span>; })}
            </div>
            <Events pick={span || side ? -1 : near} k={k} choose={(i) => { setPlay(false); choose({ kind: "moment", i }); }} />
            {LANES.map((l, i) => <LaneRow key={l.id} laid={LAID[i]} name={l.name(y ?? ("before" in at ? LO : HI))} depth={deep(LAID[i], y ?? ("before" in at ? LO : HI), half * 1.15)} panes={panes} chosen={span?.id ?? null} choose={take} />)}
            {[...BEFORE.map((b, i) => [b, i * SIDE + "px", { before: i } as At] as const), ...AFTER.map((b, i) => [b, `calc(${SIDE * (BEFORE.length + i)}px + ${along(HI) + 1} * var(--k) * 1px)`, { after: i } as At] as const)].map(([b, left, a]) => (
              <button key={b.id} type="button" tabIndex={-1} className={`tl-tall ${side?.id === b.id ? "is-lit" : ""}`} style={{ left, width: SIDE }} onClick={() => { setPlay(false); setPick(null); go(a); }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={glass(b.glass)} alt="" loading="lazy" width={600} height={800} /><span>{b.name}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="tl-line" aria-hidden />
      </div>

      <label className="tl-all">
        <span className="sr-only">Year</span>
        <span className="tl-powers" aria-hidden>{SPANS.filter((s) => s.lane === "power").map((s, i) => <i key={s.id} style={{ left: `${(along(s.from) / along(HI)) * 100}%`, width: `${((along(s.to) - along(s.from)) / along(HI)) * 100}%`, background: GLASS.power[i % 3] }}><b>{s.name}</b></i>)}</span>
        <input type="range" min={0} max={along(HI)} step={1} value={y === null ? ("before" in at ? 0 : along(HI)) : along(y)} aria-valuetext={`${big}. ${side ? side.what : says.join(" ")}`} onChange={(e) => { setPlay(false); setPick(null); go({ y: yearAt(Number(e.target.value)) }, true); }} />
      </label>

      <div className="tl-list">
          <h2>{side ? era.title : `Who is in ${big}`}</h2>
          {side ? <p className="tl-none">{era.about}</p> : (
            <ul>{lit.filter((s) => s.lane !== "power").map((s) => <li key={s.id}><button type="button" aria-pressed={span?.id === s.id} onClick={() => { setPlay(false); setPick({ kind: "span", i: index.get(s.id)! }); }}><i style={{ background: colour(s, 0) }} aria-hidden /><b>{s.name}</b><span>{label(s)}</span></button></li>)}
              {!lit.some((s) => s.lane !== "power") && <li className="tl-none">The Bible names nobody in this year.</li>}</ul>
          )}
      </div>
    </div>
  );
}

const label = (s: Span) => ({ power: "Country", ruler: "Ruler", both: "King of all Israel", judah: s.id === "athaliah" ? "Queen of Judah" : "King of Judah", israel: "King of Israel", judge: "Judge", prophet: "Prophet", person: "", jesus: "The Son of God", book: "Book of the Bible" })[s.lane];
const colour = (s: Span, i: number) => { const c = GLASS[s.lane]; return (s.did && DID[s.did].colour) || (s.did === "evil" && s.lane === "israel" ? ["#2b6b45", "#245a56"][i % 2] : s.did === "evil" ? ["#1b4f9c", "#2a4478"][i % 2] : c[i % c.length]); };

const LaneRow = memo(function LaneRow({ laid, name, depth, panes, chosen, choose }: { laid: { s: Span; row: number }[]; name: string; depth: number; panes: React.RefObject<(HTMLElement | null)[]>; chosen: string | null; choose: (p: { kind: "span"; i: number }) => void }) {
  return (
    <div className="tl-lane" style={{ height: depth * ROW + 28 }}>
      <span className="tl-name">{name}</span>
      {laid.map(({ s, row }, n) => { const i = index.get(s.id)!; return (
        <button key={s.id} type="button" tabIndex={-1} ref={(el) => { panes.current![i] = el; }} data-lane={s.lane} className={`tl-pane ${s.seen ? "is-seen" : ""} ${chosen === s.id ? "is-chosen" : ""}`} onClick={() => choose({ kind: "span", i })}
          style={{ top: 24 + row * ROW, left: `calc(${SIDE * BEFORE.length}px + ${along(s.from)} * var(--k) * 1px)`, width: `max(7px, calc(${Math.max(1, along(s.to) - along(s.from))} * var(--k) * 1px))`, background: colour(s, n) }}><span>{s.name}</span></button>
      ); })}
    </div>
  );
});

/** The events, four rows deep, each as wide as the room before the next one in its row. */
function Events({ pick, k, choose }: { pick: number; k: number; choose: (i: number) => void }) {
  const laid = useMemo(() => { const ends = [-1e9, -1e9, -1e9, -1e9]; return MOMENTS.map((m, i) => { const at = along(m.y) * k; let row = ends.findIndex((e) => at >= e); if (row < 0) row = ends.indexOf(Math.min(...ends)); const start = Math.max(at, ends[row]); ends[row] = start + 26; return { m, i, row, start }; }); }, [k]);
  /* the chosen event shows all its words, so the ones they cover keep only their mark */
  const on = laid[pick], under = (l: { row: number; start: number }) => Boolean(on) && l.row === on.row && l.start > on.start && l.start < on.start + on.m.what.length * 7.6 + 34;
  return (
    <div className="tl-lane tl-events" style={{ height: 4 * 29 + 30 }}>
      <span className="tl-name">What happened</span>
      {laid.map(({ m, i, row, start }) => { const hid = under({ row, start }), next = laid.find((l) => l.i > i && l.row === row), room = (next ? next.start : (along(HI) + 1) * k) - start; return (
        <button key={i} type="button" tabIndex={-1} className={`tl-event ${pick === i ? "is-chosen" : ""}`} style={{ left: SIDE * BEFORE.length + start, top: 23 + row * 29, width: Math.max(22, Math.min(room - 3, 330)) }} onClick={() => choose(i)}>{!hid && <><i /><span>{m.what}</span></>}</button>
      ); })}
    </div>
  );
}

function SpanCard({ s }: { s: Span }) {
  return (
    <Words title={s.name} when={s.lane === "book" ? `Tells of ${sayYears(s.from, s.to).replace(/^About/, "about")}` : `${s.seen ? "In the Bible " : s.did || s.lane === "ruler" ? "Ruled " : ""}${sayYears(s.from, s.to, Boolean(s.c))}`.replace(/(Bible|Ruled) About/, "$1 about")} say={s.about} words={s.words} refer={s.ref}>
      {s.did && <p className="tl-did">{DID[s.did].say.replace(" he ", s.id === "athaliah" ? " she " : " he ")}</p>}
      {s.person && <Link href={`/people/${s.person}`} className="link-underline">Everything about {s.name.replace(/^Queen /, "").split(/ and |,/)[0]}</Link>}
      {s.href && <Link href={s.href} className="link-underline">Read it</Link>}
    </Words>
  );
}
function Words({ title, when, say, words, refer, children }: { title?: string; when?: string; say?: string; words?: string; refer?: string; children?: React.ReactNode }) {
  return (
    <>
      {title && <h2>{title}</h2>}
      {when && <p className="tl-when">{when}</p>}
      {say && <p className="tl-about">{say}</p>}
      {words && refer && <blockquote><p>&ldquo;{nested(words)}&rdquo;</p><cite><Link href={referenceHref(refer) ?? "/bible"}>{refer}</Link></cite></blockquote>}
      <div className="tl-links">{children}</div>
    </>
  );
}
const Arrow = ({ back = false }: { back?: boolean }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" aria-hidden style={back ? { transform: "scaleX(-1)" } : undefined}><path d="M5 12h13M12 5.5 18.5 12 12 18.5" /></svg>;
