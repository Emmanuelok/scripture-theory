"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Arch } from "@/components/ui/Glass";
import { Section } from "@/components/ui/kit";
import { parallel } from "@/lib/bible-study";
import { readCode, type Place } from "@/lib/shared-reading";
import { TABLE_PASSAGES, passageCode, passageFrom, passageName, type Passage } from "@/lib/table-passages";
import { newKey, rememberKey } from "./useReading";

/** Two doors: follow with a code, or choose a passage and lead. */
export default function BeginReading() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [codeNote, setCodeNote] = useState("");
  const [typed, setTyped] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const join = async (e: React.FormEvent) => {
    e.preventDefault();
    const c = readCode(code);
    if (!c) { setCodeNote("The code is five letters and numbers."); return; }
    const r = await fetch(`/api/reading/${c}`, { cache: "no-store" }).catch(() => null);
    if (r?.ok) router.push(`/every-tongue/${c}`);
    else setCodeNote(r?.status === 404 ? "No reading has that code now. Check it with the one who leads." : ((await r?.json().catch(() => null))?.error ?? "No connection. Try again."));
  };

  const lead = async (p: Passage) => {
    setBusy(passageCode(p));
    setNote("");
    // the last verse, when only a chapter was named
    const last = (await parallel(["BSB"], p.book, p.chapter))?.rows.at(-1)?.v;
    const to = Math.min(p.to, last ?? p.to);
    if (p.from > to) { setBusy(null); setNote("That chapter is shorter than that."); return; }
    const place: Place = { b: p.book, c: p.chapter, f: p.from, t: to, v: p.from, m: "gather" };
    const key = newKey();
    const r = await fetch("/api/reading", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ place, key }) }).catch(() => null);
    const got = (await r?.json().catch(() => null)) as { ok: boolean; code?: string; error?: string } | null;
    if (got?.ok && got.code) {
      rememberKey(got.code, key);
      router.push(`/every-tongue/${got.code}`);
    } else {
      setBusy(null);
      setNote(got?.error ?? "No connection. Try again.");
    }
  };

  return (
    <>
      <form onSubmit={join} className="code-door">
        <label htmlFor="reading-code" className="font-display text-2xl text-white md:text-4xl">Following? Type the code.</label>
        <div className="flex flex-wrap gap-3">
          <input id="reading-code" className="code-box" value={code} maxLength={8} autoComplete="off" autoCapitalize="characters" spellCheck={false} enterKeyHint="go" placeholder="K7QPM"
            onChange={(e) => { setCode(e.target.value.toUpperCase()); setCodeNote(""); }} aria-describedby="reading-code-note" />
          <button type="submit" className="btn btn-primary btn-lg">Join</button>
        </div>
        <p id="reading-code-note" role="status" className="min-h-[1.5rem] text-white">{codeNote || "Or point your camera at the leader’s screen."}</p>
      </form>

      <Section title="Leading? Choose what you will read.">
        <ul className="story-wall">
          {[TABLE_PASSAGES.find((p) => p.glass === "pentecost")!, ...TABLE_PASSAGES.filter((p) => p.glass !== "pentecost")].map((p) => (
            <li key={passageCode(p)}>
              <button type="button" className="story-window" disabled={busy !== null} onClick={() => void lead(p)}>
                <Arch name={p.glass} />
                <span className="mt-3 block font-serif text-xl leading-tight text-ink-900">{p.title}</span>
                <span className="mt-1 block text-[15px] text-ink-600">{busy === passageCode(p) ? "Opening the room" : passageName(p)}</span>
              </button>
            </li>
          ))}
        </ul>
        <form className="mt-8 flex max-w-xl flex-wrap gap-3" onSubmit={(e) => {
          e.preventDefault();
          const p = passageFrom(typed);
          if (p) void lead(p);
          else setNote("Write it like Romans 8:31-39 or Psalm 100.");
        }}>
          <input className="input min-w-0 flex-1" aria-label="Another passage" value={typed} placeholder="Or any passage: Romans 8:31-39" onChange={(e) => { setTyped(e.target.value); setNote(""); }} />
          <button type="submit" className="btn btn-primary" disabled={busy !== null}>Lead it</button>
          {note && <p role="alert" className="basis-full text-[15px] text-ink-800">{note}</p>}
        </form>
      </Section>
    </>
  );
}
