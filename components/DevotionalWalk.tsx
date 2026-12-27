"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import CareNote from "@/components/CareNote";
import PracticeFocus from "@/components/practice/PracticeFocus";
import { DEFAULT_TRANSLATION, translations, type TranslationId } from "@/data/bible/translations";
import { chosenTranslation } from "@/lib/bible-reading";
import { richChapter } from "@/lib/bible-study";
import { nested } from "@/lib/quote";
import { useProfile } from "@/lib/profile";
import { nameOf, piecesOf, type Piece } from "@/lib/walk";

const all = Object.keys(translations) as TranslationId[];
const ASK = ["What does this say about God?", "What does it say about people?", "What will you do about it today?"];

/** One devotional, a step at a time: the verse, the passage around it, the reflection, three questions, a prayer. */
export default function DevotionalWalk({ entry, glass }: {
  entry: { title: string; reference: string; bookId?: string; chapter?: number; verse?: number; verseText: string; body: string; prayer: string };
  glass: string;
}) {
  const { profile, update } = useProfile();
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const [bible, setBible] = useState<TranslationId>(DEFAULT_TRANSLATION);
  const [around, setAround] = useState<Piece | null>(null);
  const [answers, setAnswers] = useState(["", "", ""]);
  const [kept, setKept] = useState(false);

  useEffect(() => {
    if (!entry.bookId || !entry.chapter) return;
    const ctl = new AbortController(), mine = chosenTranslation(all), verse = entry.verse ?? 1;
    setBible(mine);
    void richChapter(mine, entry.bookId, entry.chapter, ctl.signal).then((r) => {
      if (ctl.signal.aborted || !r) return;
      setAround(piecesOf(entry.bookId!, entry.chapter!, r.blocks).find((p) => p.from <= verse && p.to >= verse) ?? null);
    });
    return () => ctl.abort();
  }, [entry.bookId, entry.chapter, entry.verse]);

  const t = translations[bible];
  const wrote = answers.some((a) => a.trim());
  const keep = () => {
    const sp = profile.secretPlace ?? {};
    const body = ASK.map((q, i) => (answers[i].trim() ? `${q}\n${answers[i].trim()}` : "")).filter(Boolean).join("\n\n");
    update({ secretPlace: { ...sp, entries: [{ id: `d${Date.now()}`, kind: "lesson", title: entry.title, body, scriptureRef: entry.reference, date: new Date().toISOString() }, ...(sp.entries ?? [])] } });
    setKept(true);
  };

  const steps: { label: string; body: React.ReactNode }[] = [
    { label: "The verse", body: <><p className="office-words" style={{ fontSize: "clamp(1.7rem, 6.4vw, 2.7rem)", lineHeight: 1.3 }}>&ldquo;{nested(entry.verseText)}&rdquo;</p><p className="mt-5 text-lg text-ink-600" data-quiet>{entry.reference}, World English Bible</p></> },
    ...(around ? [{ label: "The passage", body: <Around piece={around} verse={entry.verse} lang={t.iso} dir={t.dir} bible={t.nameEn} /> }] : []),
    { label: "The reflection", body: <><h3 className="office-title">{entry.title}</h3>{entry.body.split("\n\n").map((p, i) => <p key={i} className="office-words">{p}</p>)}</> },
    {
      label: "Your turn",
      body: (
        <div className="space-y-6">
          <h3 className="office-title">Your turn</h3>
          {ASK.map((q, i) => (
            <label key={q} className="block text-lg text-ink-900">{q}
              <textarea className="input mt-2 min-h-[5.5rem] text-lg" value={answers[i]} onChange={(e) => { setKept(false); setAnswers(answers.map((a, n) => (n === i ? e.target.value : a))); }} />
            </label>
          ))}
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className="btn btn-night" disabled={!wrote || kept} onClick={keep}>{kept ? "Kept in your Secret Place" : "Keep it in my Secret Place"}</button>
            {!kept && <span className="text-base text-ink-600">Only what you keep is saved.</span>}
          </div>
          <CareNote text={answers.join(" ")} onlyWhenNoticed />
        </div>
      ),
    },
    { label: "A prayer", body: <><h3 className="office-title">Pray</h3><p className="office-words">{entry.prayer}</p></> },
  ];
  const i = Math.min(at, steps.length - 1);

  return (
    <>
      <button type="button" className="btn btn-primary btn-lg" onClick={() => setOpen(true)}>{at ? "Go on" : "Take five minutes"}</button>
      <PracticeFocus open={open} practice={entry.title} glass={glass} bible={t.iso} steps={steps.map((s) => s.label)} index={i} onIndex={setAt} onLeave={() => setOpen(false)} onFinish={() => { setOpen(false); setAt(0); }} finishLabel="Amen">
        {steps[i].body}
      </PracticeFocus>
    </>
  );
}

function Around({ piece, verse, lang, dir, bible }: { piece: Piece; verse?: number; lang: string; dir: string; bible: string }) {
  const gap = /^(zh|ja)/.test(lang) ? "" : " ";
  const poetry = piece.lines.some((l) => l.poetry);
  const first = piece.lines.findIndex((l) => l.v === verse);
  return (
    <div>
      <h3 className="office-title">{piece.heading ? <span lang={lang} dir={dir}>{piece.heading}</span> : nameOf([piece])}</h3>
      <div lang={lang} dir={dir} className="office-words">
        <p>
          {piece.lines.map((l, n) => (
            <span key={n} className={`${poetry ? "block-line " : ""}${l.v === verse ? "office-all" : ""}`}>{(n === 0 || piece.lines[n - 1].v !== l.v) && <sup>{l.v}</sup>}{l.t}{gap}</span>
          ))}
        </p>
      </div>
      <p className="mt-5 text-base text-ink-600" data-quiet>{nameOf([piece])}, {bible}. <Link className="link-underline" href={`/bible/${piece.book}/${piece.chapter}#v${piece.lines[Math.max(0, first)].v}`}>Open the chapter</Link></p>
    </div>
  );
}
