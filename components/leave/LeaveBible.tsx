"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { HIGHLIGHT_COLORS, type HighlightColor } from "@/components/bible/highlights";
import { Icon } from "@/components/bible/icons";
import BiblePicker from "@/components/bible/reader/BiblePicker";
import { loadMarks } from "@/components/bible/reader/store";
import { Mic } from "@/components/tongues/TongueTable";
import { Arch } from "@/components/ui/Glass";
import { Section } from "@/components/ui/kit";
import { getBook } from "@/data/bible/canon";
import { bundledTranslations, translations, type BundledId } from "@/data/bible/translations";
import { parallel } from "@/lib/bible-study";
import { giveFile, makeLeftBible } from "@/lib/left-bible";
import { parseReference } from "@/lib/reference";
import { verseName } from "@/lib/table-passages";
import { canRecord, clock, dropVoice, keepVoice, usePlayer, useRecorder, useVoices } from "@/lib/voice-box";
import Signature from "./Signature";
import { blank, COVERS, newId, useLeft, type LeftBible, type MarginNote } from "./store";

export const INK: Record<HighlightColor, string> = { amber: "#ffc53a", yellow: "#ffe45c", rose: "#f58a86", sky: "#7cc7ee", emerald: "#83cf8d", violet: "#bb9af0" };
const keepable = bundledTranslations.filter((id) => translations[id].mayKeep);

export default function LeaveBible({ example }: { example: string }) {
  const { list, change, add, full } = useLeft();
  const [at, setAt] = useState<string | null>(null);
  const [first, setFirst] = useState<string | null>(null);
  useEffect(() => setFirst(new URLSearchParams(window.location.search).get("verse")), []);
  if (!list) return <div className="min-h-[20rem]" />;
  const b = list.find((x) => x.id === at) ?? (list.length === 1 || first ? list[0] : undefined);
  const begin = () => { const n = blank(); add(n); setAt(n.id); };

  if (!b) return (
    <>
      <div className="mt-10 flex flex-wrap gap-3">
        <button type="button" className="btn btn-primary btn-lg" onClick={begin}>{list.length ? "Begin another" : "Begin one"}</button>
        <Link href="/leave/open" className="btn btn-outline btn-lg">I was given one</Link>
      </div>
      {list.length > 0 && (
        <ul className="story-wall mt-10">
          {list.map((x) => (
            <li key={x.id}>
              <button type="button" className="story-window" onClick={() => setAt(x.id)}>
                <Arch name={x.glass} />
                <span className="mt-3 block font-serif text-xl leading-tight text-ink-900">{x.to ? `For ${x.to}` : "Not named yet"}</span>
                <span className="mt-1 block text-[15px] text-ink-600">{x.notes.length} {x.notes.length === 1 ? "note" : "notes"}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {!list.length && (
        <figure className="leave-sample">
          <blockquote>
            <mark>{example}</mark>
            <cite>Joshua 1:9</cite>
          </blockquote>
          <p className="leave-hand">Your first day at school. You held my hand all the way.</p>
          <figcaption>An example</figcaption>
        </figure>
      )}
    </>
  );
  return <Desk key={b.id} b={b} first={first} full={full} change={(f) => change(b.id, f)} others={list.length > 1} back={() => { setFirst(null); setAt(null); }} begin={begin} />;
}

function Desk({ b, first, full, change, others, back, begin }: { b: LeftBible; first: string | null; full: boolean; change: (f: (b: LeftBible) => LeftBible | null) => void; others: boolean; back: () => void; begin: () => void }) {
  const set = (p: Partial<LeftBible>) => change((x) => ({ ...x, ...p }));
  const [picking, setPicking] = useState(false);
  const voices = useVoices(`leave:${b.id}:`);
  const t = translations[b.bible];
  const mine = useMarks(b);
  const notes = useMemo(() => {
    const order = (n: MarginNote) => (getBook(n.b)?.order ?? 0) * 1e6 + n.c * 1e3 + n.v;
    return b.notes.slice().sort((x, y) => order(x) - order(y));
  }, [b.notes]);

  return (
    <>
      {full && <p role="alert" className="mt-8 border-4 border-ink-900 p-4 text-ink-900">This device has no room left, so the last words you wrote were not kept. Make the file now, or clear some space.</p>}
      <section className="leave-cover nave" data-theme="dark" aria-label="The cover">
        <Arch name={b.glass} eager className="leave-cover-glass" />
        <div className="grid min-w-0 content-start gap-4">
          <label className="leave-line"><span>For</span><input value={b.to} maxLength={60} placeholder="Ama" onChange={(e) => set({ to: e.target.value })} /></label>
          <label className="leave-line"><span>From</span><input value={b.from} maxLength={60} placeholder="Nana" onChange={(e) => set({ from: e.target.value })} /></label>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="The window on the cover">
            {COVERS.map((c) => <button key={c} type="button" aria-label={c.replace("-", " ")} aria-pressed={b.glass === c} className="leave-pick" onClick={() => set({ glass: c })}><Arch name={c} /></button>)}
          </div>
          <p className="text-[15px] text-white/85">{t.nameEn}. <button type="button" className="link-underline text-white" onClick={() => setPicking(true)}>Another Bible</button></p>
        </div>
      </section>

      <Section title="The letter">
        <textarea className="input leave-hand min-h-[11rem] resize-y" aria-label="The letter" value={b.letter} maxLength={12000} placeholder={b.to ? `Dear ${b.to},` : "Dear"} onChange={(e) => set({ letter: e.target.value })} />
        <div className="mt-3"><Spoken id={`leave:${b.id}:letter`} who={b.from} label={`A letter to ${b.to || "someone you love"}`} voice={voices[`leave:${b.id}:letter`]} words="Read it aloud" /></div>
        <Signature value={b.sign} set={(sign) => set({ sign })} who={b.from} />
      </Section>

      <Section title={notes.length ? `In the margins, ${notes.length}` : "In the margins"}>
        <NewNote bible={b.bible} first={first} save={(n) => change((x) => ({ ...x, notes: [...x.notes, n] }))} />
        {mine.length > 0 && (
          <button type="button" className="btn btn-outline mt-4" onClick={() => change((x) => ({ ...x, notes: [...x.notes, ...mine] }))}>
            Bring in {mine.length} {mine.length === 1 ? "verse" : "verses"} I have already marked
          </button>
        )}
        <ul className="mt-6 grid gap-3">
          {notes.map((n) => (
            <Note key={n.id} n={n} bible={b.bible} voiceId={`leave:${b.id}:${n.id}`} voice={voices[`leave:${b.id}:${n.id}`]} who={b.from}
              change={(p) => change((x) => ({ ...x, notes: x.notes.map((y) => (y.id === n.id ? { ...y, ...p } : y)) }))}
              drop={() => { void dropVoice(`leave:${b.id}:${n.id}`); change((x) => ({ ...x, notes: x.notes.filter((y) => y.id !== n.id) })); }} />
          ))}
        </ul>
      </Section>

      <HandOver b={b} set={set} voices={voices} />

      <div className="mt-14 flex flex-wrap gap-3 border-t border-ink-200 pt-6">
        {others && <button type="button" className="btn btn-outline" onClick={back}>All of them</button>}
        <button type="button" className="btn btn-outline" onClick={begin}>Begin one for someone else</button>
        <Link href="/leave/open" className="btn btn-outline">Open one I was given</Link>
        <button type="button" className="btn btn-ghost" onClick={() => {
          if (!window.confirm(`Delete the Bible for ${b.to || "nobody named"}, with its ${b.notes.length} notes? A file you have already made is not touched.`)) return;
          for (const id of Object.keys(voices)) void dropVoice(id);
          change(() => null);
          back();
        }}>Delete this one</button>
      </div>
      <BiblePicker open={picking} onClose={() => setPicking(false)} available={keepable} chosen={[b.bible]} onChoose={(id) => { set({ bible: id as BundledId }); setPicking(false); }} />
    </>
  );
}

/** The verses this person has already highlighted or written beside, not yet brought in. */
function useMarks(b: LeftBible): MarginNote[] {
  return useMemo(() => {
    const m = loadMarks(), have = new Set(b.notes.map((n) => `${n.b}:${n.c}:${n.v}`)), out = new Map<string, MarginNote>();
    for (const k of new Set([...Object.keys(m.notes), ...Object.keys(m.highlights)])) {
      const [, book, c, v] = k.split(":");
      const at = `${book}:${c}:${v}`;
      if (!getBook(book) || have.has(at)) continue;
      const old = out.get(at);
      out.set(at, { id: old?.id ?? newId(), b: book, c: Number(c), v: Number(v), k: m.highlights[k] ?? old?.k ?? "amber", t: (m.notes[k] ?? old?.t ?? "").trim() });
    }
    return [...out.values()];
  }, [b.notes]);
}

const place = (typed: string) => {
  const r = parseReference(typed);
  return r?.verse ? { b: r.bookId, c: r.chapter, v: r.verse } : null;
};
async function versePrinted(bible: BundledId, p: { b: string; c: number; v: number }): Promise<string | null> {
  const r = await parallel([bible], p.b, p.c, { from: p.v, to: p.v });
  const cell = r?.rows[0]?.cells[0];
  return cell && "t" in cell ? cell.t : null;
}

function NewNote({ bible, first, save }: { bible: BundledId; first: string | null; save: (n: MarginNote) => void }) {
  const [typed, setTyped] = useState("");
  const [words, setWords] = useState<string | null>(null);
  const [t, setT] = useState("");
  const [k, setK] = useState<HighlightColor>("amber");
  const [note, setNote] = useState("");
  useEffect(() => { if (first) setTyped(first); }, [first]);
  const p = place(typed);
  const key = p ? `${p.b}.${p.c}.${p.v}` : "";
  useEffect(() => {
    setWords(null);
    if (!key) return;
    let live = true;
    const [b, c, v] = key.split(".");
    const wait = window.setTimeout(() => void versePrinted(bible, { b, c: +c, v: +v }).then((w) => { if (live) setWords(w); }), 300);
    return () => { live = false; window.clearTimeout(wait); };
  }, [key, bible]);
  return (
    <form className="leave-note" style={{ "--mk": INK[k] } as React.CSSProperties} onSubmit={(e) => {
      e.preventDefault();
      if (!p || words === null) { setNote(p ? "That verse isn’t in this Bible." : "Name one verse, like Joshua 1:9."); return; }
      save({ id: newId(), ...p, k, t: t.trim() });
      setTyped(""); setT(""); setNote("");
    }}>
      <div className="flex flex-wrap items-center gap-3">
        <input className="input min-w-0 flex-1 basis-52" aria-label="Which verse" value={typed} placeholder="Which verse? Joshua 1:9" onChange={(e) => { setTyped(e.target.value); setNote(""); }} />
        <Inks k={k} set={setK} />
      </div>
      {words && p && <p lang={translations[bible].iso} dir={translations[bible].dir} className="mt-4 font-serif text-xl leading-relaxed text-ink-900"><mark style={{ background: INK[k], color: "#1c1714" }}>{words}</mark></p>}
      <textarea className="input leave-hand mt-3 min-h-[5.5rem] resize-y" aria-label="What you want to say beside it" value={t} maxLength={4000} placeholder="Write beside it" onChange={(e) => setT(e.target.value)} />
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <button type="submit" className="btn btn-primary">Put it in the margin</button>
        <span role="status" className="text-ink-700">{note}</span>
      </div>
    </form>
  );
}
function Inks({ k, set }: { k: HighlightColor; set: (k: HighlightColor) => void }) {
  return (
    <span className="flex gap-1" role="group" aria-label="Colour">
      {HIGHLIGHT_COLORS.map((c) => <button key={c.id} type="button" aria-label={c.label} aria-pressed={k === c.id} className="leave-ink" style={{ background: INK[c.id] }} onClick={() => set(c.id)}>{k === c.id && <Icon id="check" size={16} strokeWidth={3} />}</button>)}
    </span>
  );
}

function Note({ n, bible, change, drop, voice, voiceId, who }: { n: MarginNote; bible: BundledId; change: (p: Partial<MarginNote>) => void; drop: () => void; voice?: Parameters<typeof Spoken>[0]["voice"]; voiceId: string; who: string }) {
  const [words, setWords] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => { let live = true; void versePrinted(bible, n).then((w) => { if (live) setWords(w); }); return () => { live = false; }; }, [bible, n]);
  const name = verseName({ book: n.b, chapter: n.c }, n.v);
  return (
    <li className="leave-note" style={{ "--mk": INK[n.k] } as React.CSSProperties}>
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-xl text-ink-900">{name}</h3>
        <button type="button" className="link-underline text-[15px] text-ink-700" aria-expanded={open} onClick={() => setOpen((x) => !x)}>{open ? "Done" : "Change"}</button>
      </div>
      <p lang={translations[bible].iso} dir={translations[bible].dir} className="mt-1 font-serif text-lg leading-relaxed text-ink-700">{words ?? "This Bible has no words at that verse."}</p>
      {open ? (
        <>
          <textarea className="input leave-hand mt-3 min-h-[5.5rem] resize-y" aria-label={`Beside ${name}`} value={n.t} maxLength={4000} onChange={(e) => change({ t: e.target.value })} />
          <div className="mt-3 flex flex-wrap items-center gap-3"><Inks k={n.k} set={(k) => change({ k })} /><button type="button" className="btn btn-ghost btn-sm" onClick={() => { if (window.confirm(`Take ${name} out of the margins?`)) drop(); }}>Take it out</button></div>
        </>
      ) : n.t && <p className="leave-hand mt-2 whitespace-pre-wrap text-ink-900">{n.t}</p>}
      {(open || voice) && <div className="mt-3"><Spoken id={voiceId} who={who} label={name} voice={voice} words="Say it instead" /></div>}
    </li>
  );
}

function Spoken({ id, who, label, voice, words }: { id: string; who: string; label: string; voice?: { blob: Blob; secs: number }; words: string }) {
  const player = usePlayer();
  const r = useRecorder((take) => void keepVoice({ id, who, label, type: take.type, secs: take.secs, at: new Date().toISOString(), blob: take.blob }));
  const [may, setMay] = useState(false);
  useEffect(() => setMay(canRecord()), []);
  if (!may && !voice) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {r.state === "on" ? (
        <button type="button" className="btn btn-primary btn-sm min-h-[2.75rem]" onClick={() => r.stop()}><Icon id="stop" size={16} /> Stop, {clock(r.secs)}</button>
      ) : (
        <>
          {voice && <button type="button" className="btn btn-outline btn-sm min-h-[2.75rem]" onClick={() => (player.playing ? player.stop() : player.play(id, voice.blob))}><Icon id={player.playing ? "stop" : "play"} size={16} /> Your voice, {clock(voice.secs)}</button>}
          {may && <button type="button" className="btn btn-outline btn-sm min-h-[2.75rem]" disabled={r.state === "asking"} onClick={() => void r.start()}><Mic size={16} /> {voice ? "Record it again" : words}</button>}
          {voice && <button type="button" className="btn btn-ghost btn-sm min-h-[2.75rem]" onClick={() => { if (window.confirm("Delete this recording?")) void dropVoice(id); }}>Delete</button>}
        </>
      )}
      {r.trouble && <span role="alert" className="text-ink-700">{r.trouble}</span>}
    </div>
  );
}

function HandOver({ b, set, voices }: { b: LeftBible; set: (p: Partial<LeftBible>) => void; voices: Parameters<typeof makeLeftBible>[2] }) {
  const [words, setWords] = useState("");
  const [show, setShow] = useState(false);
  const [step, setStep] = useState<string | null>(null);
  const [last, setMade] = useState<{ file: Awaited<ReturnType<typeof makeLeftBible>>; of: unknown[] } | null>(null);
  const [trouble, setTrouble] = useState("");
  const short = words.trim().length < 8;
  // a change after the file was made means the file is out of date
  const of = [b.notes, b.letter, b.sign, b.to, b.from, b.bible, b.glass, b.hint, words, voices];
  const made = last && last.of.every((x, i) => x === of[i]) ? last.file : null;
  const make = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrouble("");
    if (short) { setTrouble("Use at least 8 letters: a few words together are easiest to keep."); return; }
    if (typeof CompressionStream === "undefined") { setTrouble("This browser is too old to make the file. Try a newer phone or computer."); return; }
    try {
      setMade({ file: await makeLeftBible(b, words, voices, setStep), of });
      set({ made: new Date().toISOString() });
    } catch {
      setTrouble("The file could not be made. Check your connection and try again.");
    }
    setStep(null);
  };
  return (
    <section className="leave-hand-over nave" data-theme="dark" aria-label="Hand it over">
      <h2 className="text-3xl leading-tight text-white md:text-5xl">Hand it over</h2>
      <p className="mt-3 max-w-xl text-lg text-white/85">One file holds the whole Bible and everything you wrote in it. It opens in any browser, with no internet.</p>
      <form className="mt-6 grid max-w-xl gap-4" onSubmit={(e) => void make(e)}>
        <label className="grid gap-1.5 text-white">The words that open it
          <span className="flex gap-2"><input className="input min-w-0 flex-1" type={show ? "text" : "password"} autoComplete="new-password" value={words} maxLength={200} onChange={(e) => { setWords(e.target.value); setTrouble(""); }} />
            <button type="button" className="stage-btn px-4" aria-pressed={show} onClick={() => setShow((x) => !x)}>Show</button></span>
        </label>
        <label className="grid gap-1.5 text-white">A hint, printed on the cover
          <input className="input" value={b.hint} maxLength={120} placeholder="The river we fished in" onChange={(e) => set({ hint: e.target.value })} />
        </label>
        <p className="text-[15px] text-white/85">Tell {b.to || "them"} the words yourself. They are not kept here, so nobody can open the file without them, not even us.</p>
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" className="btn btn-primary btn-lg" disabled={step !== null}>{step ?? (made ? "Make it again" : "Make the file")}</button>
          {made && <button type="button" className="btn btn-night btn-lg" onClick={() => void giveFile(made.blob, made.name, made.title)}>Save or send it, {(made.blob.size / 1e6).toFixed(1)} MB</button>}
        </div>
        <p role="status" className="min-h-[1.5rem] text-white">{trouble || (made ? "It’s ready. Open it once yourself before you give it away." : "")}</p>
      </form>
    </section>
  );
}
