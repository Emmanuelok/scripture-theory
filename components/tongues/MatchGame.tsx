"use client";

import { useMemo, useState } from "react";

export type GamePair = { a: string; b: string; langA: string; langB: string; dirA?: string; dirB?: string };
const MOST = 6;

function shuffled<T>(list: T[]): T[] {
  const l = list.slice();
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}

/** Tap a word, then its partner. Each pair found lights a pane. */
export default function MatchGame({ pairs, onDone }: { pairs: GamePair[]; onDone?: () => void }) {
  const [round, setRound] = useState(0);
  const { deal, right } = useMemo(() => {
    void round;
    const seen = new Set<string>();
    const deal = shuffled(pairs).filter((p) => !seen.has(p.a) && !seen.has(p.b) && Boolean(seen.add(p.a).add(p.b))).slice(0, MOST);
    return { deal, right: shuffled(deal.map((_, i) => i)) };
  }, [pairs, round]);
  const [pick, setPick] = useState<{ side: "a" | "b"; i: number } | null>(null);
  const [found, setFound] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number | null>(null);
  const all = found.length === deal.length;

  const tap = (side: "a" | "b", i: number) => {
    setWrong(null);
    if (!pick || pick.side === side) { setPick(pick?.side === side && pick.i === i ? null : { side, i }); return; }
    if (pick.i === i) {
      const next = [...found, i];
      setFound(next);
      if (next.length === deal.length) onDone?.();
    } else setWrong(i);
    setPick(null);
  };
  const cell = (side: "a" | "b", i: number) => {
    const p = deal[i], done = found.includes(i), on = pick?.side === side && pick.i === i;
    return (
      <button key={`${side}${i}`} type="button" disabled={done} aria-pressed={on} data-done={done || undefined} data-on={on || undefined} data-wrong={wrong === i && !done ? "" : undefined}
        className={`match-cell ${side === "a" ? "tongue-home" : "tongue-other"}`} lang={side === "a" ? p.langA : p.langB} dir={(side === "a" ? p.dirA : p.dirB) ?? "ltr"} onClick={() => tap(side, i)}>
        {side === "a" ? p.a : p.b}
      </button>
    );
  };
  return (
    <div>
      <div className="match">
        <div className="grid gap-2">{deal.map((_, i) => cell("a", i))}</div>
        <div className="grid gap-2">{right.map((i) => cell("b", i))}</div>
      </div>
      <p role="status" className="mt-4 flex min-h-[2.75rem] flex-wrap items-center gap-4 text-ink-700">
        {all ? "Every pair found." : wrong !== null ? "Not those two. Ask the one beside you." : `${found.length} of ${deal.length} found`}
        {all && <button type="button" className="btn btn-outline btn-sm" onClick={() => { setRound((r) => r + 1); setFound([]); }}>Again</button>}
      </p>
    </div>
  );
}
