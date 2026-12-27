"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import Name from "@/components/people/Name";
import { Arch } from "@/components/ui/Glass";
import { childrenOf, inShort, tie, wayBetween, type Kin } from "@/lib/kinship";
import { fold } from "./PeopleFinder";
import { useFamily } from "./useFamily";

const PAIRS: [string, string][] = [["ruth", "jesus"], ["moses", "abraham"], ["mary-the-mother-of-jesus", "aaron"], ["saul", "david"], ["rahab", "solomon"], ["esther", "saul"]];

function Choose({ all, label, value, onPick }: { all: Kin[] | null; label: string; value: number; onPick: (i: number) => void }) {
  const id = useId();
  const [q, setQ] = useState<string | null>(null), [at, setAt] = useState(0);
  const f = fold((q ?? "").trim());
  const hits = useMemo(() => (all && f ? all.map((k, i) => [k, i] as const).filter(([k]) => fold(k[1]).includes(f)).sort((a, b) => Number(fold(b[0][1]).startsWith(f)) - Number(fold(a[0][1]).startsWith(f)) || b[0][4] - a[0][4]).slice(0, 8) : []), [all, f]);
  const pick = (i: number) => { onPick(i); setQ(null); setAt(0); };
  return (
    <div className="related-one">
      {all && value >= 0 ? <Arch name={all[value][0] === "jesus" ? "jesus" : `who/${all[value][0]}`} /> : <span className="arch related-empty" aria-hidden />}
      <div className="relative min-w-0">
        <label htmlFor={id} className="block text-base text-white/80">{label}</label>
        <input
          id={id} className="search-box !mt-1 !text-2xl md:!text-3xl" role="combobox" aria-expanded={hits.length > 0} aria-controls={`${id}-l`} aria-autocomplete="list" autoComplete="off" spellCheck={false}
          value={q ?? (all && value >= 0 ? all[value][1] : "")} placeholder="A name" onFocus={(e) => e.target.select()} onChange={(e) => { setQ(e.target.value); setAt(0); }} onBlur={() => window.setTimeout(() => setQ(null), 160)}
          onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setAt((n) => Math.min(hits.length - 1, n + 1)); } else if (e.key === "ArrowUp") { e.preventDefault(); setAt((n) => Math.max(0, n - 1)); } else if (e.key === "Enter" && hits[at]) { e.preventDefault(); pick(hits[at][1]); } else if (e.key === "Escape") setQ(null); }}
        />
        {hits.length > 0 && (
          <ul id={`${id}-l`} role="listbox" className="related-list">
            {hits.map(([k, i], n) => <li key={k[0]} role="option" aria-selected={n === at} onPointerDown={(e) => { e.preventDefault(); pick(i); }}><b>{k[1]}</b> <span>{k[2]}</span></li>)}
          </ul>
        )}
      </div>
    </div>
  );
}

/** Two names in, and the line of people that joins them out. */
export default function HowRelated({ first }: { first?: string }) {
  const { all } = useFamily();
  const kids = useMemo(() => (all ? childrenOf(all) : []), [all]);
  const [a, setA] = useState(-1), [b, setB] = useState(-1);
  const row = useRef<HTMLOListElement>(null);
  const find = (s: string) => all?.findIndex((k) => k[0] === s) ?? -1;
  useEffect(() => {
    if (!all) return;
    setA(all.findIndex((k) => k[0] === (first ?? "ruth"))); setB(all.findIndex((k) => k[0] === (first === "jesus" ? "adam" : "jesus")));
  }, [all, first]);
  const way = useMemo(() => (all && a >= 0 && b >= 0 ? wayBetween(all, kids, a, b) : undefined), [all, kids, a, b]);
  useEffect(() => { row.current?.scrollTo({ left: 0 }); }, [way]);
  return (
    <div className="nave people-hall" data-theme="dark">
      <div className="related-two"><Choose all={all} label="How is" value={a} onPick={setA} /><Choose all={all} label="related to" value={b} onPick={setB} /></div>
      {!first && <p className="mt-6 flex flex-wrap items-center gap-2 text-base text-white/80">Try {PAIRS.map(([x, y]) => { const i = find(x), j = find(y); return i >= 0 && j >= 0 && all ? <button key={x} type="button" className="chip h-11" onClick={() => { setA(i); setB(j); }}>{all[i][1].replace(/,.*/, "")} and {all[j][1]}</button> : null; })}</p>}
      <div aria-live="polite">
        {all && way && way.length > 0 && <p className="related-short">{inShort(all, a, way)}</p>}
        {all && way === null && <p className="related-short">The Bible doesn’t say how {all[a][1]} and {all[b][1]} are related.</p>}
        {way?.length === 0 && <p className="related-short">That is the same person.</p>}
      </div>
      {all && way && way.length > 0 && (
        <ol ref={row} className="related-way" tabIndex={0} aria-label="The people between them">
          {[a, ...way.map((s) => s.to)].map((i, n, l) => (
            <li key={`${n}${all[i][0]}`} style={{ animationDelay: `${Math.min(n, 12) * 70}ms` }}>
              <Link href={`/people/${all[i][0]}`} className="person"><Arch name={all[i][0] === "jesus" ? "jesus" : `who/${all[i][0]}`} /><Name n={all[i][1].replace(/,.*/, "")} /></Link>
              {n < l.length - 1 && <span>{tie(all, i, way[n])}</span>}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
