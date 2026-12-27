"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/bible/icons";
import BiblePicker from "@/components/bible/reader/BiblePicker";
import { useFit } from "@/components/tongues/useFit";
import { Arch } from "@/components/ui/Glass";
import Stage from "@/components/ui/Stage";
import { bibleForLanguage, bundledTranslations, isTranslationId, translations, type BundledId, type TranslationId } from "@/data/bible/translations";
import { chosenTranslation } from "@/lib/bible-reading";
import { parallel } from "@/lib/bible-study";
import { toast } from "@/lib/shell";
import type { Mode, People, Place } from "@/lib/shared-reading";
import { TABLE_PASSAGES, passageName, verseName } from "@/lib/table-passages";
import { bookWindow } from "@/lib/windows";
import QrCode from "./QrCode";
import { keyFor, rememberKey, useReading } from "./useReading";

const MINE = "scripture-theory-reading-bible";
/** A colour for each language on the wall, dark enough for white words. */
const GLASS = ["#a82614", "#14246a", "#0a5864", "#5b1f78", "#1c5b34", "#8a4a08"];

type Words = Record<number, { t: string; n: string }>;
/** The passage in up to six Bibles. */
function useWords(place: Place | null, bibles: TranslationId[]): Partial<Record<TranslationId, Words>> {
  const [all, setAll] = useState<Record<string, Words>>({});
  const at = place ? `${place.b}.${place.c}` : "";
  const list = bibles.join(",");
  const got = useRef(new Set<string>());
  useEffect(() => {
    if (!at || !list) return;
    const [b, c] = at.split(".");
    const need = list.split(",").filter((id) => !got.current.has(`${id}:${at}`)) as TranslationId[];
    if (!need.length) return;
    let live = true;
    const ask = (tries: number) => void parallel(need, b, Number(c)).then((r) => {
      if (!live) return;
      if (!r) { if (tries < 6) window.setTimeout(() => live && ask(tries + 1), 1500 * (tries + 1)); return; }
      const next: Record<string, Words> = {};
      r.versions.forEach((id, i) => {
        got.current.add(`${id}:${at}`);
        next[`${id}:${at}`] = Object.fromEntries(r.rows.flatMap((row) => { const x = row.cells[i]; return x && "t" in x ? [[row.v, { t: x.t, n: x.n ?? String(row.v) }]] : []; }));
      });
      setAll((x) => ({ ...x, ...next }));
    });
    ask(0);
    return () => { live = false; };
  }, [at, list]);
  return Object.fromEntries(bibles.map((id) => [id, all[`${id}:${at}`]]));
}

const pictureOf = (p: Place) => TABLE_PASSAGES.find((x) => x.book === p.b && x.chapter === p.c)?.glass ?? bookWindow(p.b);
const asPassage = (p: Place) => ({ book: p.b, chapter: p.c, from: p.f, to: p.t });
const tongues = (p: People) => new Set(p.bibles.map((b) => (isTranslationId(b.id) ? translations[b.id].language : b.id))).size;
const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default function ReadingRoom({ code, wall }: { code: string; wall: boolean }) {
  const router = useRouter();
  const [key, setKey] = useState<string | null>(null);
  const [bible, setBible] = useState<BundledId | null>(null);
  useEffect(() => {
    setKey(wall ? null : keyFor(code));
    let id: string | null = null;
    try { id = localStorage.getItem(MINE); } catch {}
    const theirs = (navigator.languages ?? [navigator.language]).map((l) => bibleForLanguage(l)).find((x) => x !== "BSB");
    const read = chosenTranslation(bundledTranslations);
    setBible(id && (bundledTranslations as string[]).includes(id) ? (id as BundledId) : read !== "BSB" ? (read as BundledId) : (theirs ?? "BSB"));
  }, [code, wall]);
  const choose = (id: BundledId) => { setBible(id); try { localStorage.setItem(MINE, id); } catch {} };
  const leave = () => router.push("/every-tongue");
  if (!bible) return <div className="stage nave" data-theme="dark" />;
  if (wall) return <Wall code={code} leave={leave} />;
  return <Phone code={code} mine={key} bible={bible} choose={choose} leave={leave} />;
}

/* ── a phone: the leader's or a follower's ─────────────────────── */

function Phone({ code, mine, bible, choose, leave }: { code: string; mine: string | null; bible: BundledId; choose: (id: BundledId) => void; leave: () => void }) {
  const { place, people, line, setPlace } = useReading(code, mine ? null : bible);
  const words = useWords(place, [bible])[bible];
  const [picking, setPicking] = useState(false);
  const [showCode, setShowCode] = useState(true);
  const t = translations[bible];
  const lead = mine !== null;

  /** Move, and let the phones hear of it. The last wish wins when taps come fast. */
  const wish = useRef<Place | null>(null);
  const sending = useRef(false);
  const move = useCallback((p: Partial<Place>) => {
    const from = wish.current ?? place;
    if (!from || !mine) return;
    const next = { ...from, ...p };
    wish.current = next;
    setPlace(next);
    if (sending.current) return;
    sending.current = true;
    void (async () => {
      let tries = 0;
      while (wish.current && tries < 5) {
        const now: Place = wish.current;
        const r = await fetch(`/api/reading/${code}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: mine, place: now }) }).catch(() => null);
        if (r?.ok) {
          const { turn } = (await r.json()) as { turn: number };
          if (wish.current === now) { wish.current = null; setPlace(now, turn); }
          tries = 0;
        } else {
          tries++;
          if (r?.status === 404) break;
          await new Promise((y) => window.setTimeout(y, 700 * tries));
        }
      }
      if (wish.current) toast("The phones didn’t hear that. Check your connection.");
      wish.current = null;
      sending.current = false;
    })();
  }, [place, mine, code, setPlace]);
  const step = useCallback((by: number) => {
    const p = wish.current ?? place;
    if (!p) return;
    if (p.m === "gather") { if (by > 0) { setShowCode(false); move({ m: "read" }); } return; }
    if (p.v + by > p.t || p.v + by < p.f) return;
    move({ v: p.v + by, m: p.m === "still" ? "read" : p.m });
  }, [place, move]);

  useEffect(() => {
    if (!lead) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.("input, textarea")) return;
      if (["ArrowRight", "PageDown", " "].includes(e.key)) { e.preventDefault(); step(1); }
      if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); step(-1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lead, step]);

  const end = async () => {
    if (!window.confirm("End this reading for everyone?")) return;
    await fetch(`/api/reading/${code}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: mine, end: true }) }).catch(() => {});
    rememberKey(code, null);
  };

  if (line === "none" || line === "over" || !place) return <Outside line={line} place={place} leave={leave} />;
  const now = words?.[place.v];
  const mode = place.m;
  const last = place.v >= place.t;

  return (
    <Stage label={`${passageName(asPassage(place))}, ${lead ? "leading" : "following"}`} onClose={leave} className={`room room-is-${mode}`}>
      <div className="tongues-bar">
        <button type="button" className="stage-btn" onClick={leave}><Icon id="close" size={20} /><span className="sr-only">Leave</span></button>
        <p className="min-w-0 flex-1 truncate font-display text-lg">{passageName(asPassage(place))}</p>
        <button type="button" className="stage-btn px-4" onClick={() => setPicking(true)}><span lang={t.iso} dir={t.dir}>{t.languageNative}</span><span className="sr-only">, change the language</span></button>
      </div>

      {mode === "gather" || (lead && showCode) ? (
        lead ? <Gather code={code} people={people} place={place} /> : (
          <div className="room-wait">
            <Arch name={pictureOf(place)} eager className="room-wait-glass" />
            <h1 className="font-display text-4xl text-white">You’re in</h1>
            <p className="mt-2 text-lg text-white/80">{people.phones > 1 ? `${count(people.phones, "phone", "phones")} here, ${count(tongues(people), "language", "languages")}` : "The first verse will come to you."}</p>
          </div>
        )
      ) : mode === "still" ? (
        <div className="room-wait"><Arch name={pictureOf(place)} eager className="room-still-glass" /><p className="sr-only" role="status">Silence</p></div>
      ) : (
        <Verse words={now?.t ?? (words ? "" : null)} number={now?.n ?? String(place.v)} iso={t.iso} dir={t.dir} together={mode === "all"} />
      )}

      {line === "lost" && <p role="status" className="bg-white px-4 py-2 text-center text-[#1c1714]">Connection lost. Finding the reading again.</p>}

      {lead ? (
        <div className="room-lead">
          <div className="flex flex-wrap items-center gap-2 px-2">
            <button type="button" className="stage-btn px-4" aria-pressed={showCode} onClick={() => setShowCode((x) => !x)}>{code}</button>
            <button type="button" className="stage-btn px-4" aria-pressed={mode === "all"} disabled={mode === "gather"} onClick={() => { setShowCode(false); move({ m: mode === "all" ? "read" : "all" }); }}>All aloud</button>
            <button type="button" className="stage-btn px-4" aria-pressed={mode === "still"} disabled={mode === "gather"} onClick={() => { setShowCode(false); move({ m: mode === "still" ? "read" : "still" }); }}>Silence</button>
            <button type="button" className="stage-btn px-4" onClick={() => void end()}>End</button>
            <span className="ml-auto text-[15px]" role="status">{people.phones > 0 && `${count(people.phones, "phone", "phones")}, ${count(tongues(people), "language", "languages")}`}</span>
          </div>
          <nav className="tongues-nav" aria-label="Verses">
            <button type="button" className="tongues-step" disabled={mode === "gather" || place.v <= place.f} onClick={() => step(-1)}><Icon id="arrow-left" size={22} /><span className="sr-only">Verse before</span></button>
            <Progress place={place} go={(v) => { setShowCode(false); move({ v, m: mode === "gather" || mode === "still" ? "read" : mode }); }} />
            <button type="button" className="tongues-step tongues-next" disabled={mode !== "gather" && last} onClick={() => step(1)}>
              {mode === "gather" ? "Begin" : <><span className="hidden sm:inline">Next verse</span><span className="sr-only sm:hidden">Next verse</span></>}<Icon id="arrow-right" size={22} />
            </button>
          </nav>
        </div>
      ) : (
        <div className="tongues-nav" aria-hidden><Progress place={place} /></div>
      )}
      <BiblePicker open={picking} onClose={() => setPicking(false)} available={bundledTranslations} chosen={[bible]} onChoose={(id) => { choose(id as BundledId); setPicking(false); }} />
    </Stage>
  );
}

function Progress({ place, go }: { place: Place; go?: (v: number) => void }) {
  const all = Array.from({ length: place.t - place.f + 1 }, (_, i) => place.f + i);
  const state = (v: number) => (place.m === "gather" ? {} : { "data-lit": v < place.v ? "" : undefined, "data-on": v === place.v ? "" : undefined });
  if (!go) return <div className="tongues-panes h-3">{all.map((v) => <span key={v} {...state(v)} />)}</div>;
  return (
    <div className="tongues-panes">
      {all.map((v) => <button key={v} type="button" aria-label={verseName(asPassage(place), v)} aria-current={v === place.v && place.m !== "gather" ? "true" : undefined} {...state(v)} onClick={() => go(v)}>{all.length <= 24 ? v : ""}</button>)}
    </div>
  );
}

function Verse({ words, number, iso, dir, together }: { words: string | null; number: string; iso: string; dir: string; together: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  useFit(box, words ?? "", 20, 92);
  return (
    <section className="room-verse" aria-live="polite">
      <header className="tongues-name"><span>{together ? "Everyone, aloud" : ""}</span><span className="tabular">{number}</span></header>
      <div ref={box} className="tongues-words" key={number}>
        <p lang={iso} dir={dir} className="room-words">{words === null ? "" : words || "This Bible prints no words at this verse."}</p>
      </div>
    </section>
  );
}

/** The code, large, and each language lighting as it arrives. */
function Gather({ code, people, place, wall = false }: { code: string; people: People; place: Place; wall?: boolean }) {
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  const address = `${origin}/every-tongue/${code}`;
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: `Read ${passageName(asPassage(place))} with us`, url: address });
      else { await navigator.clipboard.writeText(address); toast("Link copied"); }
    } catch {}
  };
  return (
    <div className="room-gather">
      {origin && <QrCode address={address} label={`A code that opens this reading, ${code}`} className="room-qr" />}
      <div className="min-w-0">
        <p className="text-lg text-white/80">{origin.replace(/^https?:\/\//, "")}/every-tongue</p>
        <p className="room-code" aria-label={`The code is ${[...code].join(" ")}`}>{code}</p>
        <Tongues people={people} />
        {!wall && (
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="btn btn-primary" onClick={() => void share()}>Send the link</button>
            <Link href={`/every-tongue/${code}?wall=1`} target="_blank" className="btn btn-night">Show it on a big screen</Link>
          </div>
        )}
      </div>
    </div>
  );
}

function Tongues({ people }: { people: People }) {
  if (!people.phones) return <p className="mt-3 text-lg text-white/80">Waiting for the first phone.</p>;
  return (
    <ul className="mt-4 flex flex-wrap gap-[4px]" aria-label="Languages in the room">
      {people.bibles.filter((b) => isTranslationId(b.id)).map((b, i) => {
        const t = translations[b.id as TranslationId];
        return <li key={b.id} className="room-tongue" style={{ background: GLASS[i % GLASS.length] }}><span lang={t.iso} dir={t.dir}>{t.languageNative}</span>{b.n > 1 && <b className="tabular">{b.n}</b>}</li>;
      })}
    </ul>
  );
}

/* ── the wall: a projector or a television ─────────────────────── */

function Wall({ code, leave }: { code: string; leave: () => void }) {
  const { place, people, line } = useReading(code, null);
  // The languages in the room, most followed first; English and Spanish until somebody comes.
  const [picked, setPicked] = useState<BundledId[] | null>(null);
  const [picking, setPicking] = useState(false);
  const shown = useMemo<BundledId[]>(() => {
    if (picked?.length) return picked;
    const seen = new Set<string>();
    const here = people.bibles.map((b) => b.id).filter((id): id is BundledId => (bundledTranslations as string[]).includes(id) && !seen.has(translations[id as BundledId].language) && Boolean(seen.add(translations[id as BundledId].language)));
    return here.length ? here.slice(0, 4) : ["BSB"];
  }, [people, picked]);
  const words = useWords(place, shown);
  if (line === "none" || line === "over" || !place) return <Outside line={line} place={place} leave={leave} />;
  return (
    <Stage label="The wall" onClose={leave} className={`room room-wall room-is-${place.m}`}>
      {place.m === "gather" ? (
        <Gather code={code} people={people} place={place} wall />
      ) : place.m === "still" ? (
        <div className="room-wait"><Arch name={pictureOf(place)} eager className="room-still-glass" /></div>
      ) : (
        <div className="room-panes" data-n={shown.length}>
          {shown.map((id, i) => <WallPane key={id} id={id} words={words[id]?.[place.v]} color={GLASS[i % GLASS.length]} />)}
        </div>
      )}
      <div className="room-foot">
        <button type="button" className="stage-btn" onClick={() => (document.fullscreenElement ? void document.exitFullscreen() : void document.documentElement.requestFullscreen?.().catch(() => {}))}><Icon id="expand" size={20} /><span className="sr-only">Full screen</span></button>
        <button type="button" className="stage-btn px-4" onClick={() => setPicking(true)}>Languages</button>
        <p className="font-display text-2xl text-white">{place.m === "gather" ? passageName(asPassage(place)) : verseName(asPassage(place), place.v)}</p>
        {place.m === "all" && <p className="bg-[rgb(var(--gold))] px-4 py-1 text-xl font-semibold text-[#1c1714]">Everyone, aloud</p>}
        <p className="ml-auto text-lg text-white">Join with <b className="tracking-[0.12em]">{code}</b></p>
      </div>
      <BiblePicker open={picking} many max={4} onClose={() => setPicking(false)} available={bundledTranslations} chosen={shown} onChoose={(id) => setPicked(shown.includes(id as BundledId) ? shown.filter((x) => x !== id) : [...shown, id as BundledId].slice(-4))} />
    </Stage>
  );
}
function WallPane({ id, words, color }: { id: BundledId; words?: { t: string; n: string }; color: string }) {
  const t = translations[id];
  const box = useRef<HTMLDivElement>(null);
  useFit(box, words?.t ?? "", 18, 110);
  return (
    <section className="room-pane" style={{ background: color }} aria-label={t.language}>
      <header className="tongues-name"><span lang={t.iso} dir={t.dir}>{t.languageNative}</span></header>
      <div ref={box} className="tongues-words"><p lang={t.iso} dir={t.dir}>{words?.t ?? ""}</p></div>
    </section>
  );
}

/** Before the door opens, after it closes, or when there was never a room. */
function Outside({ line, place, leave }: { line: string; place: Place | null; leave: () => void }) {
  return (
    <div className="stage nave" data-theme="dark">
      <div className="room-wait">
        {line === "over" ? (
          <>
            <Arch name={place ? pictureOf(place) : "pentecost"} eager className="room-wait-glass" />
            <h1 className="font-display text-4xl text-white">The reading has ended</h1>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {place && <Link href={`/bible/${place.b}/${place.c}#v${place.f}`} className="btn btn-primary">Read it again yourself</Link>}
              <button type="button" className="btn btn-night" onClick={leave}>Leave</button>
            </div>
          </>
        ) : line === "none" ? (
          <>
            <h1 className="font-display text-4xl text-white">No reading here</h1>
            <p className="mt-3 max-w-md text-lg text-white/80">It may have ended, or the code may be another. Ask the one who leads.</p>
            <button type="button" className="btn btn-primary mt-6" onClick={leave}>Type the code again</button>
          </>
        ) : <p role="status" className="text-xl text-white/80">Finding the reading</p>}
      </div>
    </div>
  );
}
