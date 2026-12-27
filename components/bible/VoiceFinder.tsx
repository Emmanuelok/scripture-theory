"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f’']/g, "");
const FIRST = 140;

/** Every voice by name, each set as large as it is loud. */
export default function VoiceFinder({ voices }: { voices: [slug: string, name: string, verses: number][] }) {
  const [q, setQ] = useState("");
  const [all, setAll] = useState(false);
  const found = useMemo(() => { const f = fold(q.trim()); return f ? voices.filter(([, n]) => fold(n).includes(f)) : voices; }, [q, voices]);
  const shown = all || q ? found.slice(0, all && !q ? undefined : 300) : found.slice(0, FIRST);
  return (
    <div className="nave p-5 md:p-9" data-theme="dark">
      <input className="search-box" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a voice: Miriam, a servant, the crowd" aria-label="Find a voice" autoComplete="off" spellCheck={false} />
      <p role="status" className="sr-only">{found.length} voices</p>
      <ul className="voice-wall">
        {shown.map(([slug, name, n]) => (
          <li key={slug}><Link href={`/bible/voices/${slug}`} title={`${n} ${n === 1 ? "verse" : "verses"}`} style={{ fontSize: `${(1 + Math.log2(n) * 0.17).toFixed(2)}rem` }}>{name}</Link></li>
        ))}
      </ul>
      {!found.length && <p className="mt-6 text-lg text-ink-700">Nobody by that name speaks aloud in it.</p>}
      {!all && !q && voices.length > FIRST && <button type="button" className="btn btn-outline mt-7" onClick={() => setAll(true)}>Show all {voices.length}</button>}
    </div>
  );
}
