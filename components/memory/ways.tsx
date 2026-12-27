"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSpeaker } from "@/components/bedside/speak";
import { Icon } from "@/components/bible/icons";
import { check, covered, COVERS, firstLetter, mixed, phrasesOf, plain, wordsOf, type Check, type Word } from "@/lib/memory/words";
import { breaths } from "@/lib/spoken-lines";
import { canRecord, clock, dropVoice, keepVoice, usePlayer, useRecorder, useVoices } from "@/lib/voice-box";

/* ──────────────────────────────────────────────────────────────────
   Six ways to learn the same words. In every one a covered word is a piece
   of coloured glass as wide as the word. Tapping the glass shows the word.
────────────────────────────────────────────────────────────────── */

export type Way = "listen" | "cover" | "letters" | "order" | "type" | "say";
export const WAYS: { id: Way; name: string; say: string }[] = [
  { id: "listen", name: "Listen", say: "Read the words aloud, or hear them and repeat them." },
  { id: "cover", name: "Cover words", say: "Cover a few words and say the passage. Then cover more. Tap a colour to see its word." },
  { id: "letters", name: "First letters", say: "Say the passage from the first letter of each word. Tap a letter to see its word." },
  { id: "order", name: "Put in order", say: "Tap the phrases in the right order." },
  { id: "type", name: "Type it", say: "Type the passage from memory." },
  { id: "say", name: "Say it", say: "Say it aloud from memory. Then show the words and see how you did." },
];

const GLASS = ["#2a5fc4", "#2f8f8a", "#d1542b", "#3f8f45", "#8e3b76", "#c8921f", "#b3261e", "#1f3d8f"];
const glassOf = (i: number) => GLASS[(i * 3 + (i >> 2)) % GLASS.length];
type P = { text: string; lang: string; dir: "ltr" | "rtl"; /** practice finished: how far it went */ done: (step: "reading" | "first-letters" | "blanks") => void; go: (w: Way) => void };

/** The size of the words, by how many there are. */
const sizeOf = (n: number) => (n < 22 ? "is-big" : n < 60 ? "is-mid" : "is-long");

function Words({ words, lang, dir, hide, seen, show, letters, lit, wrong, next }: { words: Word[]; lang: string; dir: "ltr" | "rtl"; hide: Set<number>; seen: Set<number>; show?: (i: number) => void; letters?: boolean; lit?: [number, number] | null; wrong?: Set<number>; next?: number }) {
  return (
    <p className={`mem-words ${sizeOf(words.length)}`} lang={lang} dir={dir}>
      {words.map((w, i) => {
        const on = hide.has(i), open = seen.has(i), dim = lit ? i < lit[0] || i >= lit[1] : false;
        const cls = `${on ? "mem-w" : ""} ${on && open ? "is-open" : ""} ${letters ? "is-letter" : ""} ${dim ? "is-dim" : ""} ${wrong?.has(i) ? "is-wrong" : ""} ${next === i ? "is-next" : ""}`;
        const word = letters && on && !open ? firstLetter(w) : w.t;
        return (
          <span key={i}>
            {on && show && !open ? <button type="button" className={cls} style={{ "--g": glassOf(i), "--i": i } as React.CSSProperties} onClick={() => show(i)} aria-label={letters ? `${word}. Show the word` : "Covered word. Show it"}><span aria-hidden>{word}</span></button> : <span className={cls || undefined} style={on ? ({ "--g": glassOf(i), "--i": i } as React.CSSProperties) : undefined}><span>{word}</span></span>}
            {w.gap}
          </span>
        );
      })}
    </p>
  );
}
const useWords = (text: string, lang: string) => useMemo(() => wordsOf(text, lang), [text, lang]);
const NONE = new Set<number>();

export function Listen({ text, lang, dir, done, go }: P) {
  const words = useWords(text, lang), lines = useMemo(() => breaths(text), [text]), { can, say, hush } = useSpeaker(lang, 0.85);
  const [at, setAt] = useState<number | null>(null), [mine, setMine] = useState(false), [room, setRoom] = useState(true), timer = useRef(0);
  const spans = useMemo(() => { let n = 0; return lines.map((l) => { const from = n; n += wordsOf(l, lang).length; return [from, n] as [number, number]; }); }, [lines, lang]);
  const stop = useCallback(() => { clearTimeout(timer.current); hush(); setAt(null); setMine(false); }, [hush]);
  useEffect(() => stop, [stop, text]);
  const read = (i: number) => {
    if (i >= lines.length) { stop(); done("reading"); return; }
    setAt(i); setMine(false);
    say(lines[i], () => { if (!room) { read(i + 1); return; } setMine(true); timer.current = window.setTimeout(() => read(i + 1), 900 + (spans[i][1] - spans[i][0]) * 480); });
  };
  return (
    <>
      <Words words={words} lang={lang} dir={dir} hide={NONE} seen={NONE} lit={at === null ? null : spans[at]} />
      <div className="mem-do">
        {can ? <button type="button" className="btn btn-primary" onClick={() => (at === null ? read(0) : stop())}>{at === null ? "Read it to me" : "Stop"}</button> : null}
        <button type="button" className={`btn ${can ? "btn-night" : "btn-primary"}`} onClick={() => { stop(); done("reading"); go("cover"); }}>I have read it aloud</button>
        {can && <label className="mem-check"><input type="checkbox" checked={room} onChange={(e) => setRoom(e.target.checked)} /> Leave time for me to repeat</label>}
      </div>
      <p className="mem-note" aria-live="polite">{at !== null ? (mine ? "Now you say it." : "Listen.") : can ? "The voice is the computer voice of your own device." : "Your device has no voice for this language. Read the words aloud, slowly, three times."}</p>
    </>
  );
}

export function Cover({ text, lang, dir, done, go }: P) {
  const words = useWords(text, lang), [step, setStep] = useState(1), [seen, setSeen] = useState(NONE);
  const hide = useMemo(() => covered(words, COVERS[step]), [words, step]);
  const to = (n: number) => { setStep(n); setSeen(new Set()); if (n >= 2) done("blanks"); };
  return (
    <>
      <Words words={words} lang={lang} dir={dir} hide={hide} seen={seen} show={(i) => setSeen((s) => new Set(s).add(i))} />
      <div className="mem-do">
        {step < 4 ? <button type="button" className="btn btn-primary" onClick={() => to(step + 1)}>Cover more</button> : <button type="button" className="btn btn-primary" onClick={() => go("say")}>Say it from memory</button>}
        {step > 0 && <button type="button" className="btn btn-night" onClick={() => to(step - 1)}>Cover fewer</button>}
        {seen.size > 0 && <button type="button" className="btn btn-night" onClick={() => setSeen(new Set())}>Cover them again</button>}
        <span className="mem-steps" role="img" aria-label={`${hide.size} of ${words.length} words are covered`}>{COVERS.slice(1).map((c, i) => <i key={c} className={i < step ? "is-on" : ""} />)}</span>
      </div>
      <p className="mem-note" aria-live="polite">{hide.size} of {words.length} words are covered.{seen.size > 0 && ` You looked at ${seen.size}.`}</p>
    </>
  );
}

export function Letters({ text, lang, dir, done, go }: P) {
  const words = useWords(text, lang), all = useMemo(() => covered(words, 1), [words]), [seen, setSeen] = useState(NONE);
  const open = seen.size >= all.size;
  return (
    <>
      <Words words={words} lang={lang} dir={dir} hide={all} seen={seen} letters show={(i) => setSeen((s) => new Set(s).add(i))} />
      <div className="mem-do">
        <button type="button" className="btn btn-primary" onClick={() => { if (open) { done("first-letters"); go("say"); } else { setSeen(new Set(all)); done("first-letters"); } }}>{open ? "Say it from memory" : "Show the words"}</button>
        {seen.size > 0 && <button type="button" className="btn btn-night" onClick={() => setSeen(new Set())}>Only the letters again</button>}
      </div>
      <p className="mem-note" aria-live="polite">{seen.size > 0 && !open ? `You looked at ${seen.size} of ${words.length} words.` : ""}</p>
    </>
  );
}

export function Order({ text, lang, dir, done, go }: P) {
  const phrases = useMemo(() => phrasesOf(text), [text]), [turn, setTurn] = useState(0), order = mixed(phrases.length, turn);
  const [put, setPut] = useState(0), [bad, setBad] = useState<number | null>(null), [slips, setSlips] = useState(0), all = put >= phrases.length;
  useEffect(() => { setPut(0); setSlips(0); setBad(null); }, [phrases, turn]);
  const tap = (i: number) => {
    // two phrases may be the same words; either may stand here
    if (phrases[i] === phrases[put]) { setBad(null); setPut(put + 1); if (put + 1 >= phrases.length) done("first-letters"); }
    else { setBad(i); setSlips(slips + 1); }
  };
  const used = new Set<number>(); for (let p = 0; p < put; p++) { const i = order.find((o) => !used.has(o) && phrases[o] === phrases[p]); if (i !== undefined) used.add(i); }
  return (
    <>
      <p className={`mem-words ${sizeOf(phrases.join(" ").split(" ").length)}`} lang={lang} dir={dir} aria-live="polite">{phrases.slice(0, put).join(" ")}{!all && <span className="mem-next" aria-hidden> </span>}</p>
      {!all && (
        <ul className="mem-slabs" lang={lang} dir={dir}>
          {order.map((i, n) => !used.has(i) && <li key={i}><button type="button" className={bad === i ? "is-bad" : ""} style={{ "--g": glassOf(n) } as React.CSSProperties} onClick={() => tap(i)}>{phrases[i]}</button></li>)}
        </ul>
      )}
      <div className="mem-do">
        {all && <button type="button" className="btn btn-primary" onClick={() => go("cover")}>Go on to covering words</button>}
        {all && <button type="button" className="btn btn-night" onClick={() => setTurn(turn + 1)}>Mix them again</button>}
      </div>
      <p className="mem-note" aria-live="polite">{all ? (slips ? `That is the right order. You tried another phrase ${slips} ${slips === 1 ? "time" : "times"}.` : "That is the right order.") : bad !== null ? "Not that one yet." : `${phrases.length - put} phrases to place.`}</p>
    </>
  );
}

export function Type({ text, lang, dir, done, go }: P) {
  const words = useWords(text, lang), byLetter = !/\p{Script=Han}/u.test(text);
  const [whole, setWhole] = useState(!byLetter), [typed, setTyped] = useState(""), [found, setFound] = useState<Check | null>(null);
  const [at, setAt] = useState(0), [miss, setMiss] = useState(NONE), [tries, setTries] = useState(0), box = useRef<HTMLInputElement>(null);
  const all = useMemo(() => covered(words, 1), [words]), end = at >= words.length;
  useEffect(() => { setTyped(""); setFound(null); setAt(0); setMiss(new Set()); setTries(0); }, [text, whole]);
  const next = (i: number) => { let n = i; while (n < words.length && !words[n].core) n++; return n; };
  const key = (c: string) => {
    if (end || !plain(c)) return;
    const want = plain(words[at].core)[0], ok = plain(c)[0] === want;
    if (ok || tries >= 1) { if (!ok) setMiss((m) => new Set(m).add(at)); const n = next(at + 1); setAt(n); setTries(0); if (n >= words.length) done("blanks"); }
    else setTries(tries + 1);
  };
  const seen = useMemo(() => new Set(words.map((_, i) => i).filter((i) => i < at)), [words, at]);
  const right = words.length - miss.size, sure = found ? found.right.filter(Boolean).length : 0;
  return (
    <>
      {byLetter && (
        <div className="mem-two" role="group" aria-label="How to type">
          <button type="button" aria-pressed={!whole} onClick={() => setWhole(false)}>First letters only</button>
          <button type="button" aria-pressed={whole} onClick={() => setWhole(true)}>Every word</button>
        </div>
      )}
      {whole ? (
        found ? (
          <p className={`mem-words ${sizeOf(words.length)}`} lang={lang} dir={dir}>
            {words.map((w, i) => <span key={i}>{found.extra.filter((e) => e.before === i).map((e, n) => <s key={n}>{e.t} </s>)}<span className={found.right[i] ? undefined : "is-wrong"}>{w.t}</span>{w.gap}</span>)}
            {found.extra.filter((e) => e.before === words.length).map((e, n) => <s key={n}> {e.t}</s>)}
          </p>
        ) : <textarea className="mem-type" lang={lang} dir={dir} rows={Math.min(9, 3 + Math.floor(words.length / 14))} value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Type the passage here" aria-label="Type the passage" spellCheck={false} autoCorrect="off" autoCapitalize="off" />
      ) : (
        <button type="button" className="mem-tap" onClick={() => box.current?.focus()} aria-label="Type the first letter of each word">
          <Words words={words} lang={lang} dir={dir} hide={all} seen={seen} wrong={miss} next={at} />
          <input ref={box} className="mem-box" value="" onChange={(e) => key(e.target.value.slice(-1))} aria-label="First letter of the next word" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} inputMode="text" />
        </button>
      )}
      <div className="mem-do">
        {whole && !found && <button type="button" className="btn btn-primary" disabled={!typed.trim()} onClick={() => { const c = check(words, typed, lang); setFound(c); if (c.share > 0.6) done("blanks"); }}>Check it</button>}
        {!whole && !end && <button type="button" className="btn btn-primary" onClick={() => box.current?.focus()}>{at ? "Go on typing" : "Start typing"}</button>}
        {!whole && !end && at > 0 && <button type="button" className="btn btn-night" onClick={() => { setMiss((m) => new Set(m).add(at)); setAt(next(at + 1)); setTries(0); box.current?.focus(); }}>Show this word</button>}
        {(found || end) && <button type="button" className="btn btn-primary" onClick={() => go("say")}>Say it from memory</button>}
        {(found || end) && <button type="button" className="btn btn-night" onClick={() => { setTyped(""); setFound(null); setAt(0); setMiss(new Set()); }}>Type it again</button>}
      </div>
      <p className="mem-note" aria-live="polite">
        {whole ? (found ? (sure === words.length && !found.extra.length ? "Every word is right." : `${sure} of ${words.length} words are right.${sure < words.length ? " The ones you missed are underlined." : ""}${found.extra.length ? " Words that are not in the passage are crossed out." : ""}`) : "Capital letters and stops do not matter.")
          : end ? (miss.size ? `${right} of ${words.length} words are right.` : "Every word is right.") : tries ? "Not that letter. Try once more." : `Type the first letter of each word. ${at} of ${words.length} done.`}
      </p>
    </>
  );
}

/** Saying it, with a recording if the reader wants one. What follows (how did it go) belongs to the page. */
export function Say({ text, lang, dir, id, label, open, setOpen }: { text: string; lang: string; dir: "ltr" | "rtl"; id: string; label: string; open: boolean; setOpen: (o: boolean) => void }) {
  const words = useWords(text, lang), all = useMemo(() => covered(wordsOf(text, lang), 1), [text, lang]), seen = open ? all : NONE;
  const key = `mem:${id}`, kept = useVoices(key)[key], { playing, play, stop: quiet } = usePlayer(), [can, setCan] = useState(false);
  const rec = useRecorder((t) => { void keepVoice({ id: key, who: "", label, type: t.type, secs: t.secs, at: new Date().toISOString(), blob: t.blob }); setOpen(true); });
  useEffect(() => setCan(canRecord()), []);
  const on = rec.state === "on";
  return (
    <>
      <Words words={words} lang={lang} dir={dir} hide={all} seen={seen} />
      <div className="mem-do">
        {!open && !on && <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>Show the words</button>}
        {!open && can && <button type="button" className={`btn ${on ? "btn-primary" : "btn-night"}`} onClick={() => (on ? rec.stop() : void rec.start())}>{on ? `Stop recording, ${clock(rec.secs)}` : "Record myself"}</button>}
        {open && kept && <button type="button" className="btn btn-night" onClick={() => (playing ? quiet() : play(key, kept.blob))}><Icon id={playing ? "close" : "play"} size={15} /> {playing ? "Stop" : `Hear my recording, ${clock(kept.secs)}`}</button>}
        {open && kept && <button type="button" className="btn btn-night" onClick={() => void dropVoice(key)}>Delete it</button>}
      </div>
      {rec.trouble ? <p className="mem-note" role="alert">{rec.trouble}</p> : on ? <p className="mem-note">Say the passage aloud. Your recording stays on this device.</p> : null}
    </>
  );
}
