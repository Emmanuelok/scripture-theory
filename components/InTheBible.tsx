"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Arch } from "@/components/ui/Glass";
import { SAYINGS, type Saying } from "@/data/sayings";
import { hang, pictureFor } from "@/lib/pictures";
import { nested } from "@/lib/quote";
import { referenceHref } from "@/lib/reference";
import { stemsOf } from "@/lib/remember";
import { sayingFor, verdict } from "@/lib/sayings";
import type { Remembered } from "@/lib/server/bible/remember";

type Answer =
  | { kind: "saying"; saying: Saying }
  | { kind: "yes" | "close" | "unsure"; verses: Remembered[] }
  | { kind: "word"; word: string; total: number };

const TRY = ["God helps those who help themselves", "All things work together for good", "Cleanliness is next to godliness", "Love your enemies", "This too shall pass", "Be still and know that I am God"];
const WINDOWS = hang(SAYINGS.map((s) => ({ title: "", reference: s.ref, about: s.words })));

/** Type what you heard. The answer comes from seven English Bibles and a short list of sayings we have looked up. */
export default function InTheBible() {
  const params = useSearchParams(), asked = params.get("q") ?? "";
  const [q, setQ] = useState(asked), [answer, setAnswer] = useState<Answer | null>(null), [of, setOf] = useState(""), [busy, setBusy] = useState(false), [trouble, setTrouble] = useState(false), out = useRef<HTMLDivElement>(null);
  const turn = useRef(0);
  const look = async (words: string) => {
    const w = words.replace(/[“”"]/g, "").trim(); if (!w) return;
    const mine = ++turn.current; setBusy(true); setTrouble(false); history.replaceState(null, "", `/in-the-bible?q=${encodeURIComponent(w)}`);
    try {
      const saying = sayingFor(w, SAYINGS); let a: Answer;
      if (saying) a = { kind: "saying", saying };
      else if (stemsOf(w).length < 2) { const r = await (await fetch(`/api/bible/search?q=${encodeURIComponent(w)}&version=BSB&limit=1`)).json(); a = { kind: "word", word: w, total: r.totalAll ?? 0 }; }
      else { const r = (await (await fetch(`/api/bible/remember?q=${encodeURIComponent(w)}&version=BSB`)).json()) as { ok: boolean; verses: Remembered[] }; if (!r.ok) throw new Error(); const best = r.verses[0]; a = { kind: best ? verdict(best.share, stemsOf(w).length) : "unsure", verses: r.verses.filter((v) => v.share > 0.4) }; }
      if (mine === turn.current) { setAnswer(a); setOf(w); }
    } catch { if (mine === turn.current) setTrouble(true); } finally { if (mine === turn.current) setBusy(false); }
  };
  useEffect(() => { void fetch("/api/bible/remember?warm=1").catch(() => {}); if (asked) void look(asked); /* the address is read once */ }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const ask = (w: string) => { setQ(w); void look(w); };
  return (
    <>
      <section className="itb nave" data-theme="dark">
        <div className="itb-in">
          <h1>Is it in the Bible?</h1>
          <form onSubmit={(e) => { e.preventDefault(); void look(q); }}>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type the words you heard" aria-label="The words you heard" maxLength={200} enterKeyHint="search" />
            <button type="submit" className="btn btn-primary" disabled={busy || !q.trim()}>{busy ? "Looking" : "Look it up"}</button>
          </form>
          <div ref={out} aria-live="polite">
            {trouble && <p className="itb-sure">We could not look it up just now. Try again in a moment.</p>}
            {!answer && !trouble && <div className="itb-try">{TRY.map((t) => <button key={t} type="button" onClick={() => ask(t)}>{t}</button>)}</div>}
            {answer && !trouble && <Verdict key={of} a={answer} of={of} />}
          </div>
        </div>
      </section>
      <section className="page mx-auto max-w-6xl px-5 pt-14" aria-labelledby="itb-list">
        <h2 id="itb-list" className="font-display text-4xl md:text-5xl">Sayings people look for in the Bible</h2>
        <ul className="itb-list">
          {SAYINGS.map((s, i) => (
            <li key={s.id}><Arch name={WINDOWS[i]} /><div><h3>{s.say}</h3><p className="itb-is">{s.is === "no" ? "It is not in the Bible." : "It is not in these words."}</p><p>{s.about}</p><blockquote>“{nested(s.words)}” <Link href={referenceHref(s.ref) ?? "/bible"}>{s.ref}</Link></blockquote></div></li>
          ))}
        </ul>
      </section>
    </>
  );
}

function Verse({ v }: { v: Remembered }) {
  return <><blockquote>“{nested(v.text)}”</blockquote><p className="itb-ref"><Link href={`/verse/${v.book}/${v.chapter}/${v.verse}`}>{v.reference}</Link>, {v.bibleName}</p></>;
}
function Verdict({ a, of }: { a: Answer; of: string }) {
  if (a.kind === "word") return (
    <div className="itb-answer"><Arch name={pictureFor({ title: a.word, about: a.word })} eager /><div><p className="itb-say">{a.total ? "Yes" : "No"}</p>
      <p className="itb-sure">{a.total ? `“${a.word}” is in ${a.total.toLocaleString("en")} ${a.total === 1 ? "verse" : "verses"} of the Berean Standard Bible.` : `The word “${a.word}” is not in the Berean Standard Bible. The Bible may still teach what the word means.`}</p>
      <div className="mem-do"><Link className="btn btn-primary" href={`/search?q=${encodeURIComponent(a.word)}`}>{a.total ? "See the verses" : "Search for it"}</Link></div></div></div>
  );
  if (a.kind === "saying") { const s = a.saying; return (
    <div className="itb-answer"><Arch name={pictureFor({ title: "", reference: s.ref, about: s.words })} eager /><div><p className="itb-say">{s.is === "no" ? "No" : "Not in these words"}</p><p className="itb-sure">{s.about}</p><blockquote>“{nested(s.words)}”</blockquote><p className="itb-ref"><Link href={referenceHref(s.ref) ?? "/bible"}>{s.ref}</Link>, Berean Standard Bible</p></div></div>
  ); }
  const [best, ...rest] = a.verses, more = rest.filter((v) => v.share > 0.55).slice(0, 3);
  if (a.kind === "unsure" || !best) return (
    <div className="itb-answer"><Arch name="search" eager /><div><p className="itb-say">We did not find it</p><p className="itb-sure">We looked for “{of}” in seven English Bibles. It may still be there in other words.{best ? " This verse is the nearest we found." : ""}</p>{best && <Verse v={best} />}</div></div>
  );
  return (
    <div className="itb-answer"><Arch name={pictureFor({ title: "", reference: best.reference, about: best.text })} eager /><div>
      <p className="itb-say">{a.kind === "yes" ? "Yes" : "Something close to it"}</p>
      <Verse v={best} />
      {best.own && <><p className="itb-sure mt-5">In the Berean Standard Bible:</p><blockquote className="is-own">“{nested(best.own)}”</blockquote></>}
      <div className="mem-do"><Link className="btn btn-primary" href={`/bible/${best.book}/${best.chapter}#v${best.verse}`}>Read the chapter</Link><Link className="btn btn-night" href={`/memory?ref=${encodeURIComponent(best.reference)}&in=${best.bible}`}>Learn it by heart</Link></div>
      {more.length > 0 && <details className="itb-more"><summary>Other verses with these words</summary>{more.map((v) => <div key={v.reference}><Verse v={v} /></div>)}</details>}
    </div></div>
  );
}
