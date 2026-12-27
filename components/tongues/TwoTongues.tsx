"use client";

import { useEffect, useState } from "react";
import BiblePicker from "@/components/bible/reader/BiblePicker";
import { Arch } from "@/components/ui/Glass";
import { Section } from "@/components/ui/kit";
import { bundledTranslations, translations, type BundledId } from "@/data/bible/translations";
import { TABLE_PASSAGES, passageCode, passageFrom, passageName, type Passage } from "@/lib/table-passages";
import { dropVoice, useVoices, voicesUnder } from "@/lib/voice-box";
import MatchGame from "./MatchGame";
import { loadTable, sameWord, saveTable, type Table } from "./store";
import TongueTable from "./TongueTable";

/** Choose the two languages and something short to read; the table opens over the page. */
export default function TwoTongues() {
  const [t, setT] = useState<Table | null>(null);
  const [picking, setPicking] = useState<"home" | "other" | null>(null);
  const [open, setOpen] = useState<Passage | null>(null);
  const [typed, setTyped] = useState("");
  const [missed, setMissed] = useState(false);
  const [need, setNeed] = useState<Passage | null>(null);
  const [playing, setPlaying] = useState(false);
  const voices = useVoices("tongues:");

  useEffect(() => setT(loadTable()), []);
  const change = (p: Partial<Table>) => setT((x) => {
    if (!x) return x;
    const next = { ...x, ...p };
    saveTable(next);
    return next;
  });

  const begin = (p: Passage) => {
    if (!t?.home) { setNeed(p); setPicking("home"); return; }
    setOpen(p);
  };
  const choose = (id: BundledId) => {
    if (!t || !picking) return;
    // the same Bible on both sides teaches nobody anything: the other one steps across
    if (picking === "home") change({ home: id, ...(t.other === id ? { other: t.home && t.home !== id ? t.home : id === "BSB" ? "RVR1909" : "BSB" } : {}) });
    else change({ other: id, ...(t.home === id ? { home: t.other } : {}) });
    setPicking(null);
    if (need && picking === "home") { setOpen(need); setNeed(null); }
  };

  const home = t?.home ? translations[t.home] : null;
  const other = translations[t?.other ?? "BSB"];
  const shared = t?.words ?? [];
  const pairs = shared.map((w) => ({ a: w.a, b: w.b, langA: translations[w.home].iso, langB: translations[w.other].iso, dirA: translations[w.home].dir, dirB: translations[w.other].dir }));
  // the readings someone's voice is kept for
  const kept = new Map<string, { code: string; label: string; who: string; bible: BundledId; ids: string[]; p: Passage }>();
  for (const v of Object.values(voices)) {
    const m = /^tongues:([A-Z0-9]+):([a-z0-9]+)\.(\d+)\.(\d+)-(\d+):\d+$/.exec(v.id);
    if (!m) continue;
    const p: Passage = { book: m[2], chapter: +m[3], from: +m[4], to: +m[5] };
    const key = `${m[1]}:${passageCode(p)}`;
    const k = kept.get(key) ?? { code: key, label: passageName(p), who: v.who, bible: m[1] as BundledId, ids: [], p };
    k.ids.push(v.id);
    kept.set(key, k);
  }

  return (
    <>
      <section aria-label="The two languages" className="tongue-doors">
        <button type="button" className="tongue-door tongue-home" onClick={() => setPicking("home")}>
          <span className="tongue-small">The language of home</span>
          <span className="tongue-big" lang={home?.iso} dir={home?.dir}>{home ? home.languageNative : "Choose it"}</span>
          <span className="tongue-small">{home ? <>{home.nameEn}. <u>Change</u></> : "31 languages wait here"}</span>
        </button>
        <button type="button" className="tongue-door tongue-other" onClick={() => setPicking("other")}>
          <span className="tongue-small">Following along</span>
          <span className="tongue-big" lang={other.iso} dir={other.dir}>{other.languageNative}</span>
          <span className="tongue-small">{other.nameEn}. <u>Change</u></span>
        </button>
      </section>
      <label className="mt-5 flex max-w-xl flex-wrap items-center gap-x-4 gap-y-2 text-ink-700">
        Who reads aloud?
        <input className="input w-56" maxLength={40} value={t?.who ?? ""} placeholder="Nana, Papa, Auntie" onChange={(e) => change({ who: e.target.value })} />
      </label>

      <Section title="What will you read?">
        <ul className="story-wall">
          {TABLE_PASSAGES.map((p) => {
            const done = t?.read.includes(passageCode(p));
            return (
              <li key={passageCode(p)}>
                <button type="button" className="story-window" onClick={() => begin(p)}>
                  <Arch name={p.glass} />
                  <span className="mt-3 block font-serif text-xl leading-tight text-ink-900">{p.title}</span>
                  <span className="mt-1 block text-[15px] text-ink-600">{passageName(p)}{done && <span className="text-flame-700"> · read together</span>}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <form
          className="mt-8 flex max-w-xl flex-wrap gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const p = passageFrom(typed);
            setMissed(!p);
            if (p) begin(p);
          }}
        >
          <input className="input min-w-0 flex-1" aria-label="Another passage" value={typed} placeholder="Or any passage: Ruth 1:16-17" onChange={(e) => { setTyped(e.target.value); setMissed(false); }} />
          <button type="submit" className="btn btn-primary">Open it</button>
          {missed && <p role="alert" className="basis-full text-[15px] text-ink-700">Write it like Ruth 1:16-17 or Psalm 23.</p>}
        </form>
      </Section>

      {kept.size > 0 && (
        <Section title="Voices you have kept" intro="They stay on this device. Save a reading as a file to give it to the family.">
          <ul className="grid gap-3 md:grid-cols-2">
            {[...kept.values()].map((k) => (
              <KeptReading key={k.code} k={k} other={t?.other ?? "BSB"} open={() => { change({ home: k.bible, ...(t?.other === k.bible ? { other: "BSB" as BundledId } : {}) }); setOpen(k.p); }} />
            ))}
          </ul>
        </Section>
      )}

      {pairs.length > 0 && (
        <Section title={pairs.length === 1 ? "A word you share" : `${pairs.length} words you share`} action={pairs.length > 2 && <button type="button" className="btn btn-primary" onClick={() => setPlaying((x) => !x)}>{playing ? "Put the game away" : "Find the pairs"}</button>}>
          {playing && pairs.length > 2 ? (
            <div className="nave p-5 md:p-8" data-theme="dark"><MatchGame pairs={pairs} /></div>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {shared.map((w, i) => (
                <li key={`${w.home}${w.a}${w.b}${w.other}`} className="shared-word">
                  <span lang={pairs[i].langA} dir={pairs[i].dirA} className="tongue-home">{w.a}</span>
                  <span lang={pairs[i].langB} dir={pairs[i].dirB} className="tongue-other">{w.b}</span>
                  <button type="button" aria-label={`Forget ${w.a}`} onClick={() => change({ words: shared.filter((x) => !sameWord(x, w)) })}>×</button>
                </li>
              ))}
            </ul>
          )}
        </Section>
      )}

      <BiblePicker open={picking !== null} onClose={() => { setPicking(null); setNeed(null); }} available={bundledTranslations} chosen={picking === "home" ? (t?.home ? [t.home] : []) : t ? [t.other] : []} onChoose={(id) => choose(id as BundledId)} />
      {open && t?.home && (
        <TongueTable key={`${passageCode(open)}${t.home}${t.other}`} passage={open} table={t as Table & { home: BundledId }} change={change} onClose={() => setOpen(null)} />
      )}
    </>
  );
}

function KeptReading({ k, other, open }: { k: { code: string; label: string; who: string; bible: BundledId; ids: string[]; p: Passage }; other: BundledId; open: () => void }) {
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      const { saveReading } = await import("@/lib/keepsake");
      await saveReading({ passage: k.p, home: k.bible, other: other === k.bible ? "BSB" : other, voices: await voicesUnder(`tongues:${k.code}:`), who: k.who });
    } finally {
      setBusy(false);
    }
  };
  const forget = async () => {
    if (window.confirm(`Delete ${k.who || "this voice"} reading ${k.label}? It is only on this device.`)) for (const id of k.ids) await dropVoice(id);
  };
  return (
    <li className="card flex flex-wrap items-center gap-x-4 gap-y-3 p-5">
      <span className="min-w-0 flex-1">
        <span className="block font-serif text-xl text-ink-900">{k.who ? `${k.who} reads ${k.label}` : k.label}</span>
        <span className="block text-[15px] text-ink-600">{translations[k.bible].language}, {k.ids.length} {k.ids.length === 1 ? "verse" : "verses"}</span>
      </span>
      <span className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary btn-sm" onClick={open}>Open</button>
        <button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={save}>{busy ? "Making it" : "Save as a file"}</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={forget}>Delete</button>
      </span>
    </li>
  );
}
