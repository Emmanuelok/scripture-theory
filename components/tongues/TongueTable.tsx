"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/bible/icons";
import { Arch } from "@/components/ui/Glass";
import Stage from "@/components/ui/Stage";
import { translations, type BundledId, type TranslationMeta } from "@/data/bible/translations";
import { parallel } from "@/lib/bible-study";
import type { PairedVerse } from "@/lib/server/bible/pairs";
import type { Mark, Pair } from "@/lib/word-pairs";
import { TABLE_PASSAGES, passageCode, passageName, sameReading, verseName, type Passage } from "@/lib/table-passages";
import { bookWindow } from "@/lib/windows";
import { canRecord, clock, dropVoice, keepVoice, usePlayer, useRecorder, useVoices } from "@/lib/voice-box";
import MatchGame, { type GamePair } from "./MatchGame";
import { sameWord, type SharedWord, type Table } from "./store";
import { useFit } from "./useFit";

type Row = { v: number; a: string; b: string; na: string; nb: string };
type Lit = { side: "a" | "b"; pair: Pair };

/**
 * The table: one verse at a time, half the screen to each language. Laid flat
 * between two people, the far half turns round to face the one across.
 */
export default function TongueTable({ passage, table, change, onClose }: { passage: Passage; table: Table & { home: BundledId }; change: (p: Partial<Table>) => void; onClose: () => void }) {
  const { home, other } = table;
  const [rows, setRows] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);
  const [pairs, setPairs] = useState<Record<number, PairedVerse>>({});
  const [at, setAt] = useState(0);
  const [lit, setLit] = useState<Lit | null>(null);
  const [facing, setFacing] = useState(false);
  const A = translations[home], B = translations[other];
  const real = useMemo<Passage>(() => (rows?.length ? { ...passage, to: Math.min(passage.to, rows[rows.length - 1].v) } : passage), [passage, rows]);

  useEffect(() => {
    const ctl = new AbortController();
    setFailed(false);
    void parallel([home, other], passage.book, passage.chapter, { from: passage.from, to: passage.to }, ctl.signal).then((r) => {
      if (ctl.signal.aborted) return;
      const list = r?.rows.map((x): Row => {
        const [a, b] = r.versions[0] === home ? x.cells : [x.cells[1], x.cells[0]];
        const say = (c: typeof a) => (c && "t" in c ? c.t : "");
        const num = (c: typeof a) => (c && "t" in c && c.n ? c.n : String(x.v));
        return { v: x.v, a: say(a), b: say(b), na: num(a), nb: num(b) };
      }).filter((x) => x.a || x.b);
      if (list?.length) setRows(list);
      else setFailed(true);
    });
    // The pairs come after; the words can be read without them.
    void fetch(`/api/bible/pairs/${passage.book}/${passage.chapter}?with=${home},${other}&from=${passage.from}&to=${passage.to}`, { signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((r: { verses: PairedVerse[] } | null) => { if (r) setPairs(Object.fromEntries(r.verses.map((x) => [x.v, x]))); })
      .catch(() => {});
    return () => ctl.abort();
  }, [home, other, passage, tries]);

  const end = rows ? rows.length : 1;
  const over = rows !== null && at >= end;
  const go = useCallback((n: number) => { setLit(null); setAt(Math.max(0, Math.min(n, end))); }, [end]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.("input, textarea")) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") go(at + 1);
      if (e.key === "ArrowLeft" || e.key === "PageUp") go(at - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [at, go]);

  // Once the last verse is passed, the reading counts.
  const code = passageCode(TABLE_PASSAGES.find((p) => sameReading(p, passage)) ?? real);
  const { read } = table;
  useEffect(() => { if (over && !read.includes(code)) change({ read: [code, ...read] }); }, [over, code, read, change]);

  /* the voice */
  const prefix = `tongues:${home}:${passageCode(real)}:`;
  const voices = useVoices(prefix);
  const row = rows && !over ? rows[at] : null;
  const id = `${prefix}${row?.v ?? 0}`;
  const player = usePlayer();
  const recorder = useRecorder((take) => {
    if (row) void keepVoice({ id, who: table.who, label: `${verseName(real, row.v)}, ${A.language}`, type: take.type, secs: take.secs, at: new Date().toISOString(), blob: take.blob });
  });
  const mayRecord = typeof window !== "undefined" && canRecord();
  const voice = voices[id];
  const { stop } = player;
  useEffect(() => { stop(); recorder.stop(false); /* a new verse, a new breath */ // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at]);

  const paired = row ? pairs[row.v] : undefined;
  const words = lit && paired && row ? { a: textOf(row.a, paired.a, lit.pair.a), b: textOf(row.b, paired.b, lit.pair.b) } : null;
  const shared: SharedWord | null = words && row ? { ...words, home, other, ref: verseName(real, row.v) } : null;
  const isKept = shared ? table.words.some((w) => sameWord(w, shared)) : false;

  return (
    <Stage label={`${passageName(real)} in ${A.language} and ${B.language}`} onClose={onClose} className="tongues">
      <div className="tongues-bar">
        <button type="button" className="stage-btn" onClick={onClose}><Icon id="close" size={20} /><span className="sr-only">Close</span></button>
        <p className="min-w-0 flex-1 truncate font-display text-lg text-white">{passageName(real)}</p>
        <button type="button" className="stage-btn px-4" aria-pressed={facing} onClick={() => setFacing((x) => !x)}>Face to face</button>
      </div>

      {!rows ? (
        <div className="tongues-wait">
          {failed ? (
            <div><p className="text-xl text-white">The words didn’t come.</p><button type="button" className="btn btn-primary mt-4" onClick={() => setTries((n) => n + 1)}>Try again</button></div>
          ) : <p role="status" className="text-xl text-white/80">Opening both Bibles</p>}
        </div>
      ) : over ? (
        <End passage={real} table={table} rows={rows} pairs={pairs} A={A} B={B} voices={Object.values(voices).length} onClose={onClose} again={() => go(0)}
          hear={() => {
            const list = rows.map((r) => voices[`${prefix}${r.v}`]).filter(Boolean);
            const next = (i: number) => { if (list[i]) player.play(list[i].id, list[i].blob, () => next(i + 1)); };
            if (player.playing) player.stop(); else next(0);
          }}
          hearing={player.playing !== null} />
      ) : row && (
        <>
          <Half side="a" t={A} number={row.na} words={row.a} marks={paired?.a} pairs={paired?.pairs} lit={lit} setLit={setLit} turned={facing}>
            {mayRecord && (recorder.state === "on" ? (
              <button type="button" className="stage-btn px-4 bg-white text-[#1c1714]" onClick={() => recorder.stop()}><Icon id="stop" size={18} className="text-[#c22a12]" /> Stop, {clock(recorder.secs)}</button>
            ) : voice ? (
              <>
                <button type="button" className="stage-btn px-4 bg-white text-[#1c1714]" onClick={() => (player.playing === id ? player.stop() : player.play(id, voice.blob))}>
                  <Icon id={player.playing === id ? "stop" : "play"} size={18} /> {player.playing === id ? "Stop" : `Hear ${voice.who || "it"} (${clock(voice.secs)})`}
                </button>
                <button type="button" className="stage-btn px-3" onClick={() => void dropVoice(id)}>Again</button>
              </>
            ) : (
              <button type="button" className="stage-btn px-4" disabled={recorder.state === "asking"} onClick={() => void recorder.start()}>
                <Mic /> Keep {table.who ? `${table.who}’s` : "this"} voice
              </button>
            ))}
          </Half>
          <div className="tongues-lead" aria-live="polite">
            {words && lit && shared ? (
              <>
                <p className="min-w-0 flex-1 leading-snug">
                  <span lang={A.iso} dir={A.dir} className="font-serif text-xl text-white">{words.a}</span>
                  <span className="mx-2 text-white/60" aria-label="goes with">·</span>
                  <span lang={B.iso} dir={B.dir} className="font-serif text-xl text-white">{words.b}</span>
                  <span className="block text-[14px] text-white/75">Together in {lit.pair.both.toLocaleString("en")} of the {lit.pair.of.toLocaleString("en")} verses that say {words.a}</span>
                </p>
                <button type="button" className="btn btn-primary btn-sm" aria-pressed={isKept} onClick={() => change({ words: isKept ? table.words.filter((w) => !sameWord(w, shared)) : [shared, ...table.words].slice(0, 400) })}>
                  {isKept ? "Kept" : "Keep it"}
                </button>
              </>
            ) : recorder.trouble ? <p role="alert" className="text-white">{recorder.trouble}</p> : (
              <p className="text-[15px] text-white/75">{paired?.pairs.length ? "Tap an underlined word to see its partner." : verseName(real, row.v)}</p>
            )}
          </div>
          <Half side="b" t={B} number={row.nb} words={row.b} marks={paired?.b} pairs={paired?.pairs} lit={lit} setLit={setLit} />
        </>
      )}

      <nav className="tongues-nav" aria-label="Verses">
        <button type="button" className="tongues-step" disabled={at === 0} onClick={() => go(at - 1)}><Icon id="arrow-left" size={22} /><span className="sr-only">Verse before</span></button>
        <div className="tongues-panes" aria-hidden>
          {rows?.map((r, i) => <span key={r.v} data-lit={i < at ? "" : undefined} data-on={i === at ? "" : undefined} />)}
        </div>
        <button type="button" className="tongues-step tongues-next" disabled={!rows || over} onClick={() => go(at + 1)}>
          <span className="hidden sm:inline">{rows && at === end - 1 ? "Finish" : "Next verse"}</span><span className="sr-only sm:hidden">{rows && at === end - 1 ? "Finish" : "Next verse"}</span><Icon id="arrow-right" size={22} />
        </button>
      </nav>
    </Stage>
  );
}

const textOf = (line: string, marks: Mark[], which: number[]) => {
  const m = marks[which[0]];
  return m ? line.slice(m.from, m.to) : "";
};

function Half({ side, t, number, words, marks, pairs, lit, setLit, turned, children }: {
  side: "a" | "b"; t: TranslationMeta; number: string; words: string; marks?: Mark[]; pairs?: Pair[]; lit: Lit | null; setLit: (l: Lit | null) => void; turned?: boolean; children?: React.ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  useFit(box, words, 18, 76);
  return (
    <section aria-label={t.language} data-turned={turned || undefined} className={`tongues-half ${side === "a" ? "tongue-home" : "tongue-other"}`}>
      <header className="tongues-name">
        <span lang={t.iso} dir={t.dir}>{t.languageNative}</span>
        <span className="tabular">{number}</span>
      </header>
      <div ref={box} className="tongues-words">
        <p lang={t.iso} dir={t.dir}>
          {words ? <Line words={words} marks={marks} pairs={pairs} side={side} lit={lit} setLit={setLit} /> : <span className="text-white/75">This Bible prints no words at this verse.</span>}
        </p>
      </div>
      {children && <footer className="tongues-voice">{children}</footer>}
    </section>
  );
}

/** The verse, with the words we can pair made touchable. */
function Line({ words, marks, pairs, side, lit, setLit }: { words: string; marks?: Mark[]; pairs?: Pair[]; side: "a" | "b"; lit: Lit | null; setLit: (l: Lit | null) => void }) {
  if (!marks || !pairs?.length) return <>{words}</>;
  const of = new Map<number, Pair>();
  for (const p of pairs) for (const i of p[side]) of.set(i, p);
  const out: React.ReactNode[] = [];
  let last = 0;
  marks.forEach((m, i) => {
    const p = of.get(i);
    if (!p) return;
    if (m.from > last) out.push(words.slice(last, m.from));
    const on = lit?.pair === p;
    out.push(
      <button key={i} type="button" className="tongues-word" aria-pressed={on} onClick={() => setLit(on && lit?.side === side ? null : { side, pair: p })}>
        {words.slice(m.from, m.to)}
      </button>,
    );
    last = m.to;
  });
  out.push(words.slice(last));
  return <>{out}</>;
}

function End({ passage, table, rows, pairs, A, B, voices, onClose, again, hear, hearing }: {
  passage: Passage; table: Table & { home: BundledId }; rows: Row[]; pairs: Record<number, PairedVerse>; A: TranslationMeta; B: TranslationMeta; voices: number; onClose: () => void; again: () => void; hear: () => void; hearing: boolean;
}) {
  const picture = TABLE_PASSAGES.find((p) => p.book === passage.book && p.chapter === passage.chapter)?.glass ?? bookWindow(passage.book);
  // The words kept from this pair of languages come first, then the surest pairs of the passage.
  const game = useMemo(() => {
    const of = (a: string, b: string): GamePair => ({ a, b, langA: A.iso, langB: B.iso, dirA: A.dir, dirB: B.dir });
    const mine = table.words.filter((w) => w.home === A.id && w.other === B.id).slice(0, 4).map((w) => of(w.a, w.b));
    const seen = new Set(mine.flatMap((p) => [p.a.toLowerCase(), p.b.toLowerCase()]));
    const rest = rows.flatMap((r) => (pairs[r.v]?.pairs ?? []).map((p) => ({ p, r })))
      .map(({ p, r }) => ({ a: textOf(r.a, pairs[r.v].a, p.a), b: textOf(r.b, pairs[r.v].b, p.b), sure: p.both / p.of, seen: p.both }))
      .filter((x) => x.b.length > (A.script.startsWith("Han") || B.script.startsWith("Han") ? 0 : 3) && x.seen >= 8 && x.sure > 0.35)
      .sort((x, y) => y.sure - x.sure);
    for (const x of rest) {
      if (seen.has(x.a.toLowerCase()) || seen.has(x.b.toLowerCase())) continue;
      seen.add(x.a.toLowerCase()).add(x.b.toLowerCase());
      mine.push(of(x.a, x.b));
      if (mine.length >= 12) break;
    }
    return mine;
    // dealt once, when the reading ends
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="tongues-end">
      <Arch name={picture} eager className="tongues-end-glass" />
      <div className="min-w-0">
        <h2 className="font-display text-3xl leading-tight text-white md:text-5xl">Read in two tongues</h2>
        <p className="mt-2 text-lg text-white/80">{passageName(passage)}, in {A.language} and {B.language}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          {voices > 0 && <button type="button" className="btn btn-primary" onClick={hear}>{hearing ? "Stop" : `Hear ${table.who || "it"} read it all`}</button>}
          <button type="button" className={voices ? "btn btn-night" : "btn btn-primary"} onClick={onClose}>Read something else</button>
          <button type="button" className="btn btn-night" onClick={again}>From the start</button>
        </div>
        {game.length > 2 && (
          <div className="mt-8 max-w-xl">
            <h3 className="mb-3 text-xl text-white">Now find the pairs</h3>
            <MatchGame pairs={game} />
          </div>
        )}
      </div>
    </div>
  );
}

export function Mic({ size = 18 }: { size?: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square">
      <rect x="9" y="3" width="6" height="11" />
      <path d="M5 11v2a7 7 0 0 0 14 0v-2M12 20v2" />
    </svg>
  );
}
