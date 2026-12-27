"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSpeaker } from "@/components/bedside/speak";
import { Icon } from "@/components/bible/icons";
import Stage from "@/components/ui/Stage";
import { glass } from "@/lib/windows";
import { PACE, PERSON_SECS, type Piece, type Step, type Walk } from "@/lib/walk";

export type WalkWords = {
  lang: string;
  dir: string;
  bible: string;
  still: { text: string; ref: string };
  verse: { ref: string; text: string } | null;
  prayer: { phrase: string; meditation: string; prompt: string };
  nation: { name: string; flag: string; points: string[] };
  listen: { text: string; ref: string };
  sent: { text: string; ref: string };
  /** The interface language, which speaks everything but Scripture. */
  locale: string;
};
export type Shown = { step: Step; glass: string; name: string };

/** One screen of a step: a piece of a reading, a person, a line of prayer. */
type Screen = { step: number; part: number; of: number; secs: number; timed: boolean };

function screensOf(walk: Walk, words: WalkWords, aloud: boolean): Screen[] {
  const pace = aloud ? PACE.aloud : PACE.quiet;
  return walk.steps.flatMap((s, step): Screen[] => {
    const many = (secs: number[], timed = false) => secs.map((n, part) => ({ step, part, of: secs.length, secs: n, timed }));
    switch (s.kind) {
      case "psalm": case "word": case "gospel": return many(s.pieces.map((p) => p.words / pace));
      case "people": return many(s.names.map(() => PERSON_SECS));
      case "nation": { const n = Math.min(s.points, words.nation.points.length); return many(Array.from({ length: n }, () => s.secs / n)); }
      case "learn": return many([s.secs / 3, s.secs / 3, s.secs / 3]);
      case "still": case "listen": return many([s.secs], true);
      // the blessing is said over all the windows at the end
      case "sent": return [];
      default: return many([s.secs]);
    }
  });
}

export default function WalkStage({ walk, shown, words, aloud: startAloud, onStep, onClose, more }: {
  walk: Walk;
  shown: Shown[];
  words: WalkWords;
  aloud: boolean;
  /** Called once when a part has been walked to its end. */
  onStep: (s: Step) => void;
  onClose: () => void;
  /** Where the reading goes on, when it didn't all fit. */
  more: { href: string; name: string } | null;
}) {
  const screens = useMemo(() => screensOf(walk, words, startAloud), [walk, words, startAloud]);
  const [i, setI] = useState(0);
  const [aloud, setAloud] = useState(startAloud);
  const [line, setLine] = useState(-1);
  const over = i >= screens.length;
  const at = screens[Math.min(i, screens.length - 1)];
  const step = walk.steps[at.step];
  const here = shown[at.step];
  const told = useRef(new Set<number>());

  const scripture = useSpeaker(words.lang, 0.92), voice = useSpeaker(words.locale, 0.92);
  const canSpeak = scripture.can && voice.can;
  const body = useRef<HTMLDivElement>(null);

  const tell = useCallback((n: number) => { if (!told.current.has(n)) { told.current.add(n); onStep(walk.steps[n]); } }, [onStep, walk]);
  const go = useCallback((to: number) => {
    const next = Math.max(0, Math.min(to, screens.length));
    if (next > i && (next >= screens.length || screens[next].step !== at.step)) tell(at.step);
    setLine(-1);
    setI(next);
  }, [i, screens, at.step, tell]);
  useEffect(() => { body.current?.scrollTo({ top: 0 }); }, [i]);

  /* a stillness ends by itself, and with the voice on so does everything */
  const [begun, setBegun] = useState(0);
  useEffect(() => { setBegun(Date.now()); }, [i]);
  useEffect(() => {
    if (over || !at.timed) return;
    const t = window.setTimeout(() => go(i + 1), at.secs * 1000);
    return () => window.clearTimeout(t);
  }, [i, over, at, go]);

  const { say: sayScripture, hush: hushScripture } = scripture;
  const { say: sayWords } = voice;
  useEffect(() => {
    if (!aloud || !canSpeak || over) return;
    const queue = linesFor(step, at.part, words);
    let live = true, t = 0;
    const next = (n: number) => {
      if (!live) return;
      if (n >= queue.length) {
        setLine(-1);
        if (!at.timed) t = window.setTimeout(() => live && go(i + 1), queue.length ? queue[queue.length - 1].rest ?? 1200 : 1200);
        return;
      }
      setLine(n);
      (queue[n].scripture ? sayScripture : sayWords)(queue[n].t, () => { t = window.setTimeout(() => next(n + 1), 250); });
    };
    t = window.setTimeout(() => next(0), 500);
    return () => { live = false; window.clearTimeout(t); hushScripture(); };
    // `go` moves with every screen; the screen itself is what starts a new line of speech
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aloud, canSpeak, over, i]);
  useEffect(() => { if (over && aloud) sayWords(words.sent.text, () => {}); /* once, at the end */ }, [over]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (line >= 0) body.current?.querySelector("[data-now]")?.scrollIntoView({ block: "center", behavior: "smooth" }); }, [line]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest?.("a, button")) return;
      if (["ArrowRight", " ", "Enter"].includes(e.key)) { e.preventDefault(); go(i + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(i - 1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, i]);

  if (over) return (
    <Stage label="Go in peace" onClose={onClose} className="walk walk-over" awake={false}>
      <div className="walk-end">
        <ol className="walk-wall" aria-label="What you walked through">
          {shown.slice(0, -1).map((s, n) => (
            // eslint-disable-next-line @next/next/no-img-element
            <li key={n} style={{ animationDelay: `${n * 160}ms` }}><img src={glass(s.glass)} alt="" width={600} height={800} /><span>{s.name}</span></li>
          ))}
        </ol>
        <p className="walk-blessing" lang="en">{words.sent.text}</p>
        <p className="text-lg text-[rgb(var(--gold))]">{words.sent.ref}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button type="button" className="btn btn-primary btn-lg" onClick={onClose}>Go in peace</button>
          {more && <Link href={more.href} className="btn btn-night btn-lg">Read on: {more.name}</Link>}
        </div>
      </div>
    </Stage>
  );

  const reading = step.kind === "psalm" || step.kind === "word" || step.kind === "gospel";
  // how much of this window is lit: by screens, or by the clock where the clock leads
  const lit = at.of > 1 ? (at.part + 1) / at.of : 1;
  return (
    <Stage label="A time with God" onClose={onClose} className="walk">
      <header className="walk-top">
        <button type="button" className="stage-btn" onClick={onClose}><Icon id="close" size={20} /><span className="sr-only">Leave</span></button>
        <p className="min-w-0 flex-1 truncate font-display text-lg text-white">{here.name}</p>
        {canSpeak && <button type="button" className="stage-btn px-4" aria-pressed={aloud} onClick={() => setAloud((x) => !x)}><Icon id={aloud ? "stop" : "play"} size={18} /> {aloud ? "Stop the voice" : "Read it to me"}</button>}
      </header>
      <div className="walk-body" data-reading={reading || undefined}>
        <div className="walk-glass" key={`glass-${at.step}`} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={glass(here.glass)} alt="" width={600} height={800} data-dark />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={glass(here.glass)} alt="" width={600} height={800} data-lit key={at.timed ? begun : "steps"}
            style={at.timed ? { animation: `walk-rise ${at.secs}s steps(${at.secs}) both` } : { clipPath: `inset(${(1 - lit) * 100}% 0 0 0)` }} />
        </div>
        <div className="walk-words" ref={body} key={`words-${i}`} tabIndex={0} aria-live="polite">
          <Words step={step} part={at.part} words={words} now={line} />
        </div>
      </div>
      <footer className="walk-foot">
        <button type="button" className="walk-back" disabled={i === 0} onClick={() => go(i - 1)}><Icon id="arrow-left" size={22} /><span className="sr-only">Back</span></button>
        <ol className="walk-way" aria-label={`Part ${at.step + 1} of ${walk.steps.length - 1}`}>
          {shown.slice(0, -1).map((s, n) => (
            <li key={n} data-state={n < at.step ? "lit" : n === at.step ? "now" : undefined}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={glass(s.glass)} alt="" width={600} height={800} />
            </li>
          ))}
        </ol>
        <button type="button" className="walk-next" onClick={() => go(i + 1)}>{nextWord(step, at)} <Icon id="arrow-right" size={20} /></button>
      </footer>
    </Stage>
  );
}

function nextWord(s: Step, at: Screen): string {
  const last = at.part === at.of - 1;
  if (s.kind === "still" || s.kind === "listen") return "Go on";
  if (s.kind === "learn") return last ? "I said it" : at.part ? "All of it hidden" : "Hide some";
  if (s.kind === "prayer" || s.kind === "people" || s.kind === "nation") return "Amen";
  return last ? "Go on" : "Next";
}

/** Everything the voice says on one screen, in order. `rest`: the quiet left for praying after it. */
type Said = { t: string; scripture?: boolean; rest?: number };
function linesFor(s: Step, part: number, w: WalkWords): Said[] {
  switch (s.kind) {
    case "still": return [{ t: w.still.text }];
    case "listen": return [{ t: w.listen.text }];
    case "psalm": case "word": case "gospel": return s.pieces[part].lines.map((l) => ({ t: l.t, scripture: true }));
    case "learn": return part === 0 && w.verse ? [{ t: w.verse.text }, { t: w.verse.ref, rest: 6000 }] : [{ t: "", rest: 15000 }].filter((x) => x.t);
    case "prayer": return [{ t: w.prayer.phrase }, { t: w.prayer.meditation }, { t: w.prayer.prompt, rest: 20000 }];
    case "people": return [{ t: `Pray for ${s.names[part].name}.`, rest: 18000 }];
    case "nation": return [...(part === 0 ? [{ t: `Pray for ${w.nation.name}.` }] : []), { t: w.nation.points[part], rest: 10000 }];
    case "sent": return [];
  }
}

function Words({ step: s, part, words: w, now }: { step: Step; part: number; words: WalkWords; now: number }) {
  switch (s.kind) {
    case "still": return <Big text={w.still.text} under={w.still.ref} />;
    case "listen": return <Big text={w.listen.text} under={`${w.listen.ref}. Say nothing for a while.`} />;
    case "sent": return null;
    case "psalm": case "word": case "gospel": return <Read piece={s.pieces[part]} first={part === 0} name={s.name} w={w} now={now} />;
    case "learn": return w.verse && <Big text={part === 0 ? w.verse.text : hide(w.verse.text, part)} under={part === 2 ? `Say ${w.verse.ref} from the heart.` : w.verse.ref} />;
    case "prayer": return (
      <div>
        <p className="walk-big">{w.prayer.phrase}</p>
        <p className="walk-small mt-5">{w.prayer.meditation}</p>
        <p className="walk-ask">{w.prayer.prompt}</p>
      </div>
    );
    case "people": return (
      <div>
        <p className="walk-small">Pray for</p>
        <p className="walk-name">{s.names[part].name}</p>
        {s.names[part].note && <p className="walk-small mt-4">{s.names[part].note}</p>}
      </div>
    );
    case "nation": return (
      <div>
        <p className="walk-small">Pray for</p>
        <p className="walk-name">{w.nation.name} <span aria-hidden>{w.nation.flag}</span></p>
        <p className="walk-ask">{w.nation.points[part]}</p>
      </div>
    );
  }
}
export const Big = ({ text, under }: { text: string; under: string }) => <div><p className="walk-big" style={{ whiteSpace: "pre-line" }}>{text}</p><p className="walk-small mt-5">{under}</p></div>;

/** Words fade from a verse being learned: first every third, then all but their first letters. */
function hide(text: string, part: number): string {
  let n = 0;
  return text.replace(/\p{L}[\p{L}\p{M}’']*/gu, (x) => (part === 2 ? `${x[0]}${"·".repeat(Math.max(0, x.length - 1))}` : ++n % 3 === 0 ? "—".repeat(Math.max(2, Math.ceil(x.length / 2))) : x));
}

export function Read({ piece, first, name, w, now }: { piece: Piece; first: boolean; name: string; w: Pick<WalkWords, "lang" | "dir" | "bible">; now: number }) {
  const paras: { poetry: boolean; lines: { v: number; t: string; i: number }[] }[] = [];
  piece.lines.forEach((l, i) => {
    const last = paras[paras.length - 1];
    if (!i || piece.lines[i - 1].para !== l.para) { if (last && l.poetry && last.poetry) last.lines.push({ ...l, i }); else paras.push({ poetry: l.poetry, lines: [{ ...l, i }] }); }
    else last.lines.push({ ...l, i });
  });
  const joiner = /^(zh|ja)/.test(w.lang) ? "" : " ";
  return (
    <div>
      {(piece.heading || first) && <h2 lang={piece.heading ? w.lang : undefined} dir={piece.heading ? w.dir : undefined} className="walk-head">{piece.heading ?? name}</h2>}
      <div lang={w.lang} dir={w.dir} className="walk-text">
        {paras.map((p, k) => (
          <p key={k} data-poetry={p.poetry || undefined}>
            {p.lines.map((l) => (
              <span key={l.i} data-now={now === l.i || undefined}>{(l.i === 0 || piece.lines[l.i - 1].v !== l.v) && <sup>{l.v}</sup>}{l.t}{!p.poetry && joiner}</span>
            ))}
          </p>
        ))}
      </div>
      {first && <p className="mt-5 text-[15px] text-white/70">{w.bible}</p>}
    </div>
  );
}
