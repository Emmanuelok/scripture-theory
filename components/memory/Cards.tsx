"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import BibleSelect from "@/components/memory/BibleSelect";
import { bibleOf, fetchPassages, langOf } from "@/components/memory/store";
import { Arch } from "@/components/ui/Glass";
import { BUNDLED_IDS, type TranslationId } from "@/data/bible/translations";
import type { MemoryVerse } from "@/data/memory";
import { chosenTranslation } from "@/lib/bible-reading";
import { pictureFor } from "@/lib/pictures";

/** A list of passages as cards to print, cut and fold: the reference on one half, the words on the other. */
export default function Cards() {
  const [refs, setRefs] = useState(""), [bible, setBible] = useState<TranslationId>("BSB"), [cards, setCards] = useState<MemoryVerse[]>([]), [trouble, setTrouble] = useState(false);
  useEffect(() => { const q = new URL(location.href).searchParams, b = q.get("in") as TranslationId | null; setRefs(q.get("v") ?? "Psalm 23:1; John 3:16; Romans 8:28; Philippians 4:6-7"); setBible(b && (BUNDLED_IDS as readonly string[]).includes(b) ? b : chosenTranslation(BUNDLED_IDS)); }, []);
  useEffect(() => {
    if (!refs.trim()) return; let live = true;
    const t = window.setTimeout(async () => {
      // the reader of references takes twenty at a time
      const all = refs.split(/[;\n]/).map((s) => s.trim()).filter(Boolean), groups = Array.from({ length: Math.ceil(all.length / 8) }, (_, i) => all.slice(i * 8, i * 8 + 8).join("; "));
      const got = await Promise.all(groups.map((g) => fetchPassages(g, bible).catch(() => [] as MemoryVerse[])));
      if (live) { const l = got.flat(); setCards(l); setTrouble(l.length < all.length); }
    }, 500);
    return () => { live = false; clearTimeout(t); };
  }, [refs, bible]);
  return (
    <div className="page mx-auto max-w-5xl px-5">
      <div className="no-print">
        <Link href="/memory" className="link-underline text-flame-700">Verses by heart</Link>
        <h1 className="mt-3 font-display text-5xl">Cards to print</h1>
        <p className="mt-3 max-w-2xl text-lg text-ink-700">Print the page and cut along the lines. Fold each card in the middle, so that the reference is on one side and the words are on the other.</p>
        <label className="mt-6 block text-base font-semibold">Passages, with a semicolon between them<textarea className="input mt-2 w-full font-normal" rows={3} value={refs} onChange={(e) => setRefs(e.target.value)} /></label>
        <div className="mt-4 flex flex-wrap gap-3"><BibleSelect value={bible} onChange={setBible} label="Bible" className="on-paper" /><button type="button" className="btn btn-primary" onClick={() => print()} disabled={!cards.length}>Print {cards.length || ""} {cards.length === 1 ? "card" : "cards"}</button></div>
        {trouble && <p className="mt-4 text-base" role="status">Some of these were not found. Write each one like John 3:16.</p>}
      </div>
      <ul className="mem-cards">
        {cards.map((v, i) => <li key={`${v.id}${i}`}><div className="mem-card-a"><Arch name={pictureFor({ title: "", reference: v.ref, about: v.text })} eager /><b>{v.ref}</b></div><div className="mem-card-b" lang={langOf(v).lang} dir={langOf(v).dir} data-long={v.text.length > 420 ? "" : undefined}><p>{v.text}</p><small>{v.ref}, {bibleOf(v)?.nameEn}</small></div></li>)}
      </ul>
      {cards.some((v) => bibleOf(v)?.licence.id !== "PD") && <p className="mem-credit">{bibleOf(cards[0])?.attribution}</p>}
    </div>
  );
}
