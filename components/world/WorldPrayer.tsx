"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSpeaker } from "@/components/bedside/speak";
import Globe, { type Focus } from "@/components/globe/Globe";
import type { Mark } from "@/components/globe/draw";
import { nested } from "@/lib/quote";
import { referenceHref } from "@/lib/reference";
import type { SituationToPray } from "@/lib/server/world-now";
import type { Kind } from "@/lib/world-news";
import { usePrayed } from "./usePrayed";

type News = { at: number; situations: SituationToPray[]; joined: Record<string, number> };
/** One glass for each kind of need. Every mark has its name beside it as well. */
const GLASS: Record<Kind, [colour: string, name: string]> = {
  persecution: ["#e5352b", "Persecution"], war: ["#ff7a2f", "War"], famine: ["#f2dc4a", "Hunger"], disaster: ["#2f9bff", "Disasters"], disease: ["#37c978", "Sickness"], loss: ["#b9c4d6", "Loss of life"],
  trafficking: ["#ff6fae", "Children and trafficking"], refugees: ["#2ac7c9", "Refugees"], israel: ["#8fb2ff", "Israel and Palestine"], leaders: ["#a874ff", "Leaders"], gospel: ["#ffffff", "The Gospel"],
};
const ago = (at: number, now: number) => { const m = Math.max(0, Math.round((now - at) / 60000)); return m < 2 ? "just now" : m < 60 ? `${m} minutes ago` : m < 120 ? "1 hour ago" : m < 2880 ? `${Math.round(m / 60)} hours ago` : `${Math.round(m / 1440)} days ago`; };
const people = (n: number) => `${n.toLocaleString("en")} ${n === 1 ? "person has" : "people have"} prayed today`;
const spot = (s: SituationToPray): [number, number] => [s.lng ?? 0, s.lat ?? 0];

export default function WorldPrayer({ standing }: { standing: SituationToPray[] }) {
  const [news, setNews] = useState<News | null>(null), [failed, setFailed] = useState(false), [now, setNow] = useState(0);
  const [kind, setKind] = useState<Kind | "all">("all"), [open, setOpen] = useState<string | null>(null), [country, setCountry] = useState<{ iso: string } | null>(null);
  const [walk, setWalk] = useState<number | null>(null), [focus, setFocus] = useState<Focus | null>(null);
  const prayed = usePrayed(news?.joined), list = useRef<HTMLOListElement>(null), globe = useRef<HTMLDivElement>(null);

  const load = useCallback(() => {
    fetch("/api/world").then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<News>; })
      .then((n) => { setNews(n); setFailed(!n.situations.length); setNow(Date.now()); }, () => { setFailed(true); setNow(Date.now()); });
  }, []);
  useEffect(() => {
    load();
    const again = setInterval(() => { if (!document.hidden) load(); }, 300_000), clock = setInterval(() => setNow(Date.now()), 60_000);
    return () => { clearInterval(again); clearInterval(clock); };
  }, [load]);

  const live = Boolean(news?.situations.length), all = useMemo(() => (news?.situations.length ? news.situations : failed ? standing : []), [news, failed, standing]);
  const kinds = useMemo(() => (Object.keys(GLASS) as Kind[]).flatMap((k) => { const n = all.filter((s) => s.kind === k).length; return n ? [[k, n] as const] : []; }), [all]);
  const shown = useMemo(() => (kind === "all" ? all : all.filter((s) => s.kind === kind)), [all, kind]);
  const seven = useMemo(() => all.slice(0, 7), [all]);
  const at = walk !== null && walk < seven.length ? seven[walk] : all.find((s) => s.id === open) ?? null;
  const marks = useMemo<Mark[]>(() => (walk === null ? shown : seven).map((s) => ({ id: s.id, at: spot(s), name: s.country, weight: s.weight, colour: GLASS[s.kind][0] })), [shown, seven, walk]);

  const turnTo = (s: SituationToPray) => setFocus({ at: spot(s), zoom: 1.75, key: `${s.id}${Date.now()}` });
  const choose = (id: string | null, scroll = false) => {
    setOpen(id); setCountry(null); const s = all.find((x) => x.id === id);
    if (!s) { setFocus((f) => (f ? { at: f.at, zoom: 1, key: `out${Date.now()}` } : null)); return; }
    turnTo(s);
    if (scroll) requestAnimationFrame(() => document.getElementById(`s-${s.id}`)?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
  };
  const step = (n: number) => { setWalk(n); setOpen(null); setCountry(null); if (n < seven.length) turnTo(seven[n]); else setFocus({ at: [20, 12], zoom: 1, key: "end" }); globe.current?.parentElement?.scrollIntoView({ block: "start" }); };
  const pick = (hit: { mark?: string; iso?: string }) => {
    if (walk !== null) return;
    if (hit.mark) { if (kind !== "all" && !shown.some((s) => s.id === hit.mark)) setKind("all"); choose(hit.mark, true); return; }
    const here = hit.iso && all.find((s) => s.iso === hit.iso);
    if (here) { setKind("all"); choose(here.id, true); } else setCountry(hit.iso ? { iso: hit.iso } : null);
  };

  return (
    <section data-theme="dark" className={`world nave text-ink-900 ${walk !== null ? "is-walk" : ""}`}>
      <header className="world-head">
        <h1 className="font-display text-5xl leading-none text-white md:text-6xl">Pray for the world</h1>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-ink-700">News from around the world. Choose a situation and pray for it.</p>
        <button type="button" className="btn btn-primary mt-5" disabled={!all.length} onClick={() => step(0)}>Pray for seven situations</button>
      </header>

      <div className="world-globe" ref={globe}>
        <Globe marks={marks} chosen={at?.id ?? null} gold={at?.iso ?? country?.iso ?? null} focus={focus} onPick={pick} drift label="A globe with a mark on each place in the news. The same places are in the list." className="h-full w-full" />
        {country && <CountryNote iso={country.iso} close={() => setCountry(null)} />}
      </div>

      <div className="world-feed">
        {walk === null ? (
          <>
            <p className="text-[15px] text-ink-600" role="status">
              {live ? `${all.length} situations. Updated ${ago(news!.at, now)}.` : failed ? "The news is not available right now. You can pray for these countries, where Christians suffer for their faith." : "Loading the news…"}
            </p>
            {kinds.length > 1 && (
              <div className="world-kinds" role="group" aria-label="Show">
                <button type="button" className={`chip ${kind === "all" ? "chip-active" : ""}`} aria-pressed={kind === "all"} onClick={() => setKind("all")}>All</button>
                {kinds.map(([k, n]) => (
                  <button key={k} type="button" className={`chip ${kind === k ? "chip-active" : ""}`} aria-pressed={kind === k} onClick={() => setKind(kind === k ? "all" : k)}>
                    <span aria-hidden className="world-glass" style={{ background: GLASS[k][0] }} />{GLASS[k][1]} <span className="tabular opacity-70">{n}</span>
                  </button>
                ))}
              </div>
            )}
            {!all.length && !failed && <div aria-hidden className="mt-4 space-y-3">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-24" />)}</div>}
            <ol ref={list} className="world-list">
              {shown.map((s) => {
                const on = s.id === open;
                return (
                  <li key={s.id} id={`s-${s.id}`} className={on ? "is-open" : ""} style={{ ["--glass" as string]: GLASS[s.kind][0] }}>
                    <button type="button" className="world-item" aria-expanded={on} onClick={() => choose(on ? null : s.id)}>
                      <span className="flex flex-wrap items-baseline gap-x-3 text-[15px] text-ink-600">
                        <span className="font-semibold text-white">{s.country}</span><span>{GLASS[s.kind][1]}</span>{live && <span>{ago(s.at, now)}</span>}
                      </span>
                      <span className="mt-1 block text-[1.2rem] font-semibold leading-snug text-white">{s.title}</span>
                    </button>
                    {on && <Prayer s={s} live={live} now={now} prayed={prayed} />}
                  </li>
                );
              })}
            </ol>
          </>
        ) : walk < seven.length ? (
          <Walk key={seven[walk].id} s={seven[walk]} n={walk} of={seven.length} live={live} now={now} prayed={prayed} go={step} stop={() => { setWalk(null); setFocus({ at: spot(seven[walk]), zoom: 1, key: "stop" }); }} />
        ) : (
          <div className="py-6">
            <h2 className="font-display text-4xl leading-tight text-white">You prayed for the world today</h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-ink-700">Thank you for praying. You can also pray for today&rsquo;s country.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/pray/nations" className="btn btn-primary">Today&rsquo;s country</Link>
              <button type="button" className="btn btn-night" onClick={() => setWalk(null)}>See all situations</button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

type Prayed = ReturnType<typeof usePrayed>;

function Prayer({ s, live, now, prayed }: { s: SituationToPray; live: boolean; now: number; prayed: Prayed }) {
  return (
    <div className="world-open">
      {s.say && <p className="text-[17px] leading-relaxed text-ink-800">{s.say}</p>}
      <h3 className="mt-6 text-lg font-semibold text-white">What to pray for</h3>
      <ul className="world-points">{s.points.map((p) => <li key={p}>{p}</li>)}</ul>
      {s.verses[0] && <Verse v={s.verses[0]} />}
      <Words s={s} />
      <Joined id={s.id} prayed={prayed} />
      {live && <Sources s={s} now={now} />}
    </div>
  );
}

function Verse({ v }: { v: { ref: string; text: string } }) {
  const href = referenceHref(v.ref);
  return (
    <figure className="mt-6">
      <blockquote className="font-serif text-[1.35rem] leading-snug text-white">&ldquo;{nested(v.text)}&rdquo;</blockquote>
      <figcaption className="mt-2 text-[15px] text-ink-600">{href ? <Link href={href} className="link-underline">{v.ref}</Link> : v.ref}</figcaption>
    </figure>
  );
}

function Words({ s }: { s: SituationToPray }) {
  const { can, say, hush } = useSpeaker("en", 0.88), [on, setOn] = useState(false);
  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-white">A prayer</h3>
        {can && <button type="button" className="text-[15px] font-semibold text-gold underline underline-offset-4 min-h-[2.75rem]" onClick={() => { if (on) { hush(); setOn(false); } else { setOn(true); say(s.prayer, () => setOn(false)); } }}>{on ? "Stop" : "Read aloud"}</button>}
      </div>
      <p className="mt-1 text-[1.15rem] leading-relaxed text-ink-800">{s.prayer}</p>
      <p className="mt-2 text-[15px] text-ink-600">This prayer was written with the help of AI.</p>
    </div>
  );
}

function Joined({ id, prayed, after }: { id: string; prayed: Prayed; after?: () => void }) {
  const what = `s:${id}`, done = prayed.done(what), n = prayed.count(what);
  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
      <button type="button" className={`btn ${done && !after ? "btn-night" : "btn-primary"}`} aria-pressed={after ? undefined : done} onClick={() => { if (!done) prayed.pray(what); after?.(); }}>{after ? "I prayed. Next" : done ? "You prayed" : "I prayed"}</button>
      {n > 0 && <span className="text-[15px] text-ink-700" role="status">{people(n)}</span>}
    </div>
  );
}

function Sources({ s, now }: { s: SituationToPray; now: number }) {
  return (
    <div className="mt-7 border-t border-white/15 pt-4">
      <h3 className="text-[15px] font-semibold text-white">News reports</h3>
      <ul className="mt-2 space-y-2">
        {s.reports.map((r) => (
          <li key={r.link}>
            <a href={r.link} target="_blank" rel="noopener noreferrer nofollow" className="group block py-1 text-[15px] leading-snug text-ink-700 hover:text-white">
              <span className="underline decoration-white/30 underline-offset-4 group-hover:decoration-gold">{r.title}</span> <span className="whitespace-nowrap text-ink-600">{r.source}, {ago(r.at, now)}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Walk({ s, n, of, live, now, prayed, go, stop }: { s: SituationToPray; n: number; of: number; live: boolean; now: number; prayed: Prayed; go: (n: number) => void; stop: () => void }) {
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => { head.current?.focus({ preventScroll: true }); }, []);
  return (
    <div style={{ ["--glass" as string]: GLASS[s.kind][0] }}>
      <div className="flex items-center justify-between gap-4 text-[15px] text-ink-700">
        <span>{n + 1} of {of}</span>
        <button type="button" className="min-h-[2.75rem] font-semibold text-gold underline underline-offset-4" onClick={stop}>Stop</button>
      </div>
      <div aria-hidden className="world-steps">{Array.from({ length: of }, (_, i) => <i key={i} className={i <= n ? "is-on" : ""} />)}</div>
      <p className="mt-5 flex items-center gap-2 text-[17px] text-ink-700"><span aria-hidden className="world-glass" style={{ background: GLASS[s.kind][0] }} /><b className="font-semibold text-white">{s.country}</b> {GLASS[s.kind][1]}</p>
      <h2 ref={head} tabIndex={-1} className="mt-2 text-[1.6rem] font-semibold leading-snug text-white outline-none md:text-3xl">{s.title}</h2>
      <h3 className="mt-6 text-lg font-semibold text-white">What to pray for</h3>
      <ul className="world-points">{s.points.slice(0, 3).map((p) => <li key={p}>{p}</li>)}</ul>
      <Words s={s} />
      {s.verses[0] && <Verse v={s.verses[0]} />}
      <Joined id={s.id} prayed={prayed} after={() => go(n + 1)} />
      <div className="mt-4 flex gap-5 text-[15px] font-semibold text-ink-700">
        {n > 0 && <button type="button" className="min-h-[2.75rem] underline underline-offset-4" onClick={() => go(n - 1)}>Back</button>}
        <button type="button" className="min-h-[2.75rem] underline underline-offset-4" onClick={() => go(n + 1)}>Skip</button>
      </div>
      {live && <Sources s={s} now={now} />}
    </div>
  );
}

const names = typeof Intl.DisplayNames === "function" ? new Intl.DisplayNames(["en"], { type: "region" }) : null;
function CountryNote({ iso, close }: { iso: string; close: () => void }) {
  let name = iso; try { name = names?.of(iso) ?? iso; } catch { /* keep the code */ }
  return (
    <div className="world-note" role="status">
      <p className="text-[17px] text-ink-800"><b className="font-semibold text-white">{name}</b> is not in the list right now.</p>
      <div className="mt-3 flex gap-3"><Link href={`/pray/nations/${iso.toLowerCase()}`} className="btn btn-primary btn-sm">Pray for {name}</Link><button type="button" className="btn btn-night btn-sm" onClick={close}>Close</button></div>
    </div>
  );
}
