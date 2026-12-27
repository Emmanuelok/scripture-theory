"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import Globe, { type Focus } from "@/components/globe/Globe";
import NationFlag from "@/components/NationFlag";
import { dayFile, nextDay, roundOn } from "@/lib/round";
import { useProfile, type NationPrayed } from "@/lib/profile";
import { useReaderDay } from "@/lib/useToday";

export type RoundCountry = { iso: string; name: string; native?: string; at: [number, number] };
const long = (d: Date) => d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const short = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/** One country a day, in a list that starts again. The calendar says only whose day it is. It never says that anyone prayed:
    the one count shown here is the reader's own, from the countries they marked. */
export default function CountryRound({ order, made }: { order: RoundCountry[]; made: string }) {
  const today = useReaderDay(made), round = useMemo(() => roundOn(today, order.length), [today, order.length]);
  const now = order[round.day - 1], [shown, setShown] = useState<number | null>(null), [focus, setFocus] = useState<Focus | null>(null), [found, setFound] = useState<string | null>(null);
  const upTo = shown ?? round.day, lit = useMemo(() => new Set(order.slice(0, upTo).map((c) => c.iso)), [order, upTo]);
  const { profile, mounted } = useProfile(), mine = useMemo(() => new Set(mounted ? (profile.nationsPrayed ?? []).map((n) => n.iso) : []), [mounted, profile.nationsPrayed]);
  const mineHere = order.filter((c) => mine.has(c.iso)).length;
  const playing = shown !== null, timer = useRef(0), country = order.find((c) => c.iso === found) ?? null;
  const turn = useCallback((c: RoundCountry, zoom = 1.5) => setFocus({ at: c.at, zoom, key: `${c.iso}${Date.now()}` }), []);

  useEffect(() => { setFocus({ at: now.at, zoom: 1, key: `today${now.iso}` }); }, [now]);
  useEffect(() => () => clearInterval(timer.current), []);
  const stop = () => { clearInterval(timer.current); setShown(null); setFocus({ at: now.at, zoom: 1, key: `back${Date.now()}` }); };
  const play = () => {
    setFound(null);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let n = 0, turned = -1; const from = now.at[0]; clearInterval(timer.current); setShown(0);
    timer.current = window.setInterval(() => {
      n += Math.max(1, round.day / 130); const quarter = Math.floor((n / round.day) * 4);
      if (quarter !== turned && quarter < 4) { turned = quarter; setFocus({ at: [((from + 90 * (quarter + 1) + 540) % 360) - 180, 14], zoom: 1, key: `play${Date.now()}` }); }
      if (n >= round.day) stop(); else setShown(Math.floor(n));
    }, 70);
  };
  const find = (iso: string | null) => { if (playing) stop(); setFound(iso); const c = order.find((x) => x.iso === iso); if (c) turn(c, 1.75); };

  return (
    <section data-theme="dark" className="world is-round nave text-ink-900" aria-labelledby="round-title">
      <div className="world-globe">
        <Globe day chosen={null} gold={country?.iso ?? now.iso} lit={lit} focus={focus} onPick={(hit) => find(order.some((c) => c.iso === hit.iso) ? hit.iso! : null)} label={`A globe. ${now.name}, today's country, is gold. The countries before it in the list are coloured.`} className="h-full w-full" />
      </div>
      <div className="world-feed">
        <h1 id="round-title" className="font-display text-5xl leading-none text-white md:text-6xl">A country a day</h1>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-ink-700">There is one country to pray for each day. After all {round.of} countries, the list starts again.</p>

        <div className="mt-7 flex items-center gap-4">
          <NationFlag iso={now.iso} alt="" className="h-14 w-20 shrink-0 border-2 border-[#0d0b0a]" />
          <div className="min-w-0">
            <p className="text-[15px] text-ink-700">Today, day {round.day} of {round.of}</p>
            <p className="font-display text-3xl leading-tight text-gold md:text-4xl">{now.name}</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <a href="#today" className="btn btn-primary">Pray for {now.name}</a>
          <button type="button" className="btn btn-night" onClick={playing ? stop : play}>{playing ? "Stop" : "Show the order"}</button>
        </div>

        <div className="round-panes mt-8" role="img" aria-label={`Today is day ${round.day} of ${round.of}. ${mineHere ? `You have prayed for ${mineHere} of these countries.` : ""}`}>
          {order.map((c, i) => <i key={c.iso} title={c.name} className={`${i + 1 === round.day && !playing ? "is-today" : i < upTo ? "is-on" : ""} ${mine.has(c.iso) ? "is-mine" : ""}`} />)}
        </div>
        <p className="mt-4 text-[15px] leading-relaxed text-ink-700">{playing ? `Day ${Math.max(1, upTo)}: ${order[Math.max(0, upTo - 1)].name}` : `The list ends on ${short(round.ends)} with ${order.at(-1)!.name}. The next day it starts again with ${order[0].name}.`}</p>
        {!playing && mounted && <p className="mt-2 text-[15px] leading-relaxed text-ink-700">{mineHere ? `You have prayed for ${mineHere} of these ${round.of} countries. ${mineHere === 1 ? "It has" : "They have"} a white window above.` : "When you mark a country as prayed for, its window above turns white."}</p>}

        <FindDay order={order} today={today} country={country} find={find} />
      </div>
    </section>
  );
}

function FindDay({ order, today, country, find }: { order: RoundCountry[]; today: Date; country: RoundCountry | null; find: (iso: string | null) => void }) {
  const id = useId(), [words, setWords] = useState(""), q = fold(words);
  const hits = q.length > 1 ? order.filter((c) => fold(c.name).includes(q) || fold(c.native ?? "").includes(q)).slice(0, 6) : [];
  const day = country ? nextDay(order.indexOf(country), today, order.length) : null;
  const save = () => {
    if (!country || !day) return; const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([dayFile(country.name, country.iso, day.date, location.origin)], { type: "text/calendar" }));
    a.download = `${country.name.toLowerCase().replace(/[^a-z]+/g, "-")}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  return (
    <div className="mt-8 border-t border-white/15 pt-6">
      <label htmlFor={id} className="text-xl font-semibold text-white">Find your country&rsquo;s day</label>
      <input id={id} className="input mt-3" type="search" autoComplete="off" placeholder="Type a country" value={words} onChange={(e) => { setWords(e.target.value); if (country) find(null); }} />
      {hits.length > 0 && !country && (
        <ul className="mt-2">{hits.map((c) => (
          <li key={c.iso}><button type="button" className="flex min-h-[3rem] w-full items-center gap-3 px-2 text-left text-[17px] text-white hover:bg-white/10" onClick={() => { setWords(c.name); find(c.iso); }}><NationFlag iso={c.iso} alt="" className="h-6 w-9 shrink-0" />{c.name}</button></li>
        ))}</ul>
      )}
      {q.length > 1 && !hits.length && !country && <p className="mt-3 text-[15px] text-ink-700" role="status">No country matches that.</p>}
      {country && day && (
        <div className="mt-4" role="status">
          <p className="text-lg leading-relaxed text-ink-800"><b className="font-semibold text-white">{country.name}</b> {day.in === 0 ? "is today’s country." : `has its day on ${long(day.date)}${day.in === 1 ? ", tomorrow." : `, in ${day.in} days.`}`}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            {day.in > 0 && <button type="button" className="btn btn-primary btn-sm" onClick={save}>Add to my calendar</button>}
            <Link href={`/pray/nations/${country.iso.toLowerCase()}`} className="btn btn-night btn-sm">Pray for {country.name} now</Link>
          </div>
        </div>
      )}
    </div>
  );
}
