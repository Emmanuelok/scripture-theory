"use client";

import { useEffect, useState } from "react";
import BiblePicker from "@/components/bible/reader/BiblePicker";
import { Arch } from "@/components/ui/Glass";
import { Section } from "@/components/ui/kit";
import { AFTER, DYING, LEARNED, MEMORY, MEMORY_HYMNS, SITTING, type Door } from "@/data/bedside";
import { bibleForLanguage, bundledTranslations, translations, type BundledId } from "@/data/bible/translations";
import { hymns } from "@/data/hymns";
import { HYMN_WINDOW } from "@/lib/pictures";
import { slotKey } from "@/lib/slots";
import { breaths } from "@/lib/spoken-lines";
import { passageName, type TablePassage } from "@/lib/table-passages";
import { useVoices } from "@/lib/voice-box";
import BedsideStage, { passageSaying, type Saying } from "./BedsideStage";

const KEY = "scripture-theory-bedside";
type Kept = { door: Door; bible: BundledId; who: string };

const HYMNS: Saying[] = MEMORY_HYMNS.flatMap((id) => {
  const h = hymns.find((x) => x.id === id);
  if (!h || h.held || !h.verses.length) return [];
  const lines = h.verses.flatMap((v, i) => [v, ...(h.refrain ? [h.refrain] : [])].flatMap((x) => x.split("\n")).flatMap((x) => breaths(x)).map((t) => ({ v: i + 1, t })));
  return [{ id: `hymn:${id}`, title: h.title, name: h.author, glass: HYMN_WINDOW[id] ?? "song", lang: "en", dir: "ltr", lines }];
});

export default function Bedside() {
  const [k, setK] = useState<Kept | null>(null);
  const [picking, setPicking] = useState(false);
  const [open, setOpen] = useState<Saying | null>(null);
  const voices = useVoices("bedside:");

  useEffect(() => {
    const theirs = (navigator.languages ?? [navigator.language]).map((l) => bibleForLanguage(l)).find((x) => x !== "BSB") ?? "KJV";
    let s: Partial<Kept> = {};
    try { s = JSON.parse(localStorage.getItem(slotKey(KEY)) ?? "{}"); } catch {}
    setK({
      door: s.door === "memory" ? "memory" : "dying",
      bible: (bundledTranslations as string[]).includes(s.bible ?? "") ? (s.bible as BundledId) : theirs,
      who: typeof s.who === "string" ? s.who.slice(0, 40) : "",
    });
  }, []);
  const change = (p: Partial<Kept>) => setK((x) => {
    if (!x) return x;
    const n = { ...x, ...p };
    try { localStorage.setItem(slotKey(KEY), JSON.stringify(n)); } catch {}
    return n;
  });
  const door = k?.door ?? "dying";
  const bible = k?.bible ?? "KJV";
  const t = translations[bible];
  const list = (door === "dying" ? [...DYING, ...AFTER] : MEMORY).map((p) => passageSaying(p, bible));
  const all = door === "memory" ? [...list, ...HYMNS] : list;
  const another = () => setOpen((x) => all[(all.findIndex((s) => s.id === x?.id) + 1) % all.length]);

  const tile = (p: TablePassage) => {
    const s = passageSaying(p, bible);
    return <Tile key={s.id} s={s} voice={voices[`bedside:${s.id}`]?.who ?? null} open={() => setOpen(s)} heard={Boolean(voices[`bedside:${s.id}`])} />;
  };
  return (
    <>
      <div className="bed-doors" role="tablist" aria-label="Who are you sitting with?">
        {([["dying", "Someone who is dying", "door-light"], ["memory", "Someone whose memory is fading", "lamp-stand"]] as const).map(([id, label, name]) => (
          <button key={id} type="button" role="tab" aria-selected={door === id} className="bed-door" onClick={() => change({ door: id })}>
            <Arch name={name} eager />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <Section title="Whose words did they grow up with?" intro="Choose the Bible they learned by heart.">
        <div className="flex flex-wrap items-center gap-2">
          {[bible, ...LEARNED.filter((id) => id !== bible).slice(0, 5)].map((id) => (
            <button key={id} type="button" className={`chip h-11 ${id === bible ? "chip-active" : ""}`} aria-pressed={id === bible} onClick={() => change({ bible: id as BundledId })}>{translations[id].nameEn}</button>
          ))}
          <button type="button" className="btn btn-outline btn-sm min-h-[2.75rem]" onClick={() => setPicking(true)}>All 41</button>
        </div>
        <label className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-ink-700">
          Your name, if you leave your voice
          <input className="input w-56" maxLength={40} value={k?.who ?? ""} placeholder="Your daughter, Ama" onChange={(e) => change({ who: e.target.value })} />
        </label>
      </Section>

      <Section title={door === "dying" ? "Say it with them" : "Begin, and let them finish"} intro={`One line at a time, in the ${t.nameEn}. The whole screen is the button.`}>
        <ul className="story-wall">{(door === "dying" ? DYING : MEMORY).map(tile)}</ul>
      </Section>
      {door === "memory" && (
        <Section title="Sing it with them">
          <ul className="story-wall">{HYMNS.map((s) => <Tile key={s.id} s={s} voice={voices[`bedside:${s.id}`]?.who ?? null} heard={Boolean(voices[`bedside:${s.id}`])} open={() => setOpen(s)} />)}</ul>
        </Section>
      )}
      {door === "dying" && (
        <Section title="Afterwards">
          <ul className="story-wall">{AFTER.map(tile)}</ul>
        </Section>
      )}

      <Section title="While you sit">
        <ul className="bed-lines">
          {SITTING[door].map((l) => (
            <li key={l.text}>
              {l.text}
              {l.source && <a className="link-underline mt-1 block text-[15px] text-flame-700" href={l.source.href} target="_blank" rel="noopener noreferrer">{l.source.label}</a>}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[15px] text-ink-600">Drafted with AI from the sources named. No nurse or chaplain has checked it yet.</p>
      </Section>
      <BiblePicker open={picking} onClose={() => setPicking(false)} available={bundledTranslations} chosen={[bible]} onChoose={(id) => { change({ bible: id as BundledId }); setPicking(false); }} />
      {open && <BedsideStage key={open.id} saying={open} door={door} who={k?.who ?? ""} onClose={() => setOpen(null)} onNext={another} />}
    </>
  );
}

function Tile({ s, open, heard, voice }: { s: Saying; open: () => void; heard: boolean; voice: string | null }) {
  return (
    <li>
      <button type="button" className="story-window" onClick={open}>
        <Arch name={s.glass} />
        <span className="mt-3 block font-serif text-xl leading-tight text-ink-900">{s.title}</span>
        <span className="mt-1 block text-[15px] text-ink-600">{s.passage ? passageName(s.passage) : s.name}{heard && <span className="text-flame-700"> · {voice ? `${voice}’s voice` : "with a voice"}</span>}</span>
      </button>
    </li>
  );
}
