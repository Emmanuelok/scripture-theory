"use client";

import { useEffect, useState } from "react";
import type { WordCard } from "@/lib/server/bible/words";
import WordTile from "./WordTile";

/** Look for a Hebrew or Greek word by what it means, how it sounds, its letters or its number. */
export default function WordFinder() {
  const [q, setQ] = useState(""), [found, setFound] = useState<WordCard[] | null>(null), [note, setNote] = useState("");
  useEffect(() => {
    const ask = q.trim(), ctl = new AbortController();
    if (!ask) { setFound(null); setNote(""); return; }
    const t = window.setTimeout(() => {
      fetch(`/api/bible/lexicon?q=${encodeURIComponent(ask)}`, { signal: ctl.signal }).then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
        .then((d: { words: WordCard[] }) => { setFound(d.words); setNote(d.words.length ? `${d.words.length} words` : "No word like that is behind the Berean Bible."); })
        .catch((e) => { if ((e as Error).name !== "AbortError") setNote("This needs a connection. Try again in a moment."); });
    }, 220);
    return () => { window.clearTimeout(t); ctl.abort(); };
  }, [q]);
  return (
    <div>
      <input className="search-box !px-5" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Love, shalom, or G26" aria-label="Find a Hebrew or Greek word" autoComplete="off" spellCheck={false} />
      <p role="status" className="mt-3 min-h-[1.6rem] text-lg text-ink-700">{note}</p>
      {found && found.length > 0 && <div className="word-window mt-3">{found.map((w, i) => <WordTile key={w.strongs} w={w} tone={i * 4 + w.word.length} count />)}</div>}
    </div>
  );
}
