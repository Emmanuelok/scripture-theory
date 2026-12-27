"use client";

import { useEffect, useMemo, useState } from "react";
import { useSpeaker } from "@/components/bedside/speak";
import { getBook } from "@/data/bible/canon";
import { DEFAULT_TRANSLATION, translations, type TranslationId } from "@/data/bible/translations";
import quotations from "@/data/quotes/components-today-WalkToday.json";
import { chosenTranslation } from "@/lib/bible-reading";
import { localDayKey } from "@/lib/date-helpers";
import { pictureFor } from "@/lib/pictures";
import { quotesFrom } from "@/lib/quote";
import { glass } from "@/lib/windows";
import { LENGTHS, type Minutes, type Step } from "@/lib/walk";
import { DAYS_AHEAD, useAhead } from "./useAhead";
import { loadChoice, saveChoice, savePlace, useWalk, type WalkWants } from "./useWalk";
import WalkStage, { type Shown, type WalkWords } from "./WalkStage";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);
const STILL = { text: bible("Psalm 46:10 | Be still … I am God"), ref: "Psalm 46:10" };
const LISTEN = { text: bible("1 Samuel 3:9 | Speak, LORD … is listening"), ref: "1 Samuel 3:9" };
const SENT = { text: bible("Numbers 6:24-26 | May the … you peace"), ref: "Numbers 6:24–26" };

export type WalkDay = {
  now: Date;
  locale: string;
  plan: { id: string; day: number; reference: string; /** today's reading and the ones after it */ coming: string[] };
  prayer: { phrase: string; meditation: string; prompt: string; glass: string };
  nation: { name: string; flag: string; points: string[] };
  verse: { ref: string; text: string } | null;
  people: { id: string; name: string; note?: string }[];
  /** Mark what was done: the plan's day only when all of it was read. */
  onDone: (s: Step, wholeReading: boolean) => void;
};

const all = Object.keys(translations) as TranslationId[];

/** "How much time do you have?" The day is laid out to fit, and walked window by window. */
export default function WalkToday({ day }: { day: WalkDay }) {
  const [{ minutes, aloud }, choose] = useState<{ minutes: Minutes; aloud: boolean }>({ minutes: 15, aloud: false });
  const [id, setId] = useState<TranslationId>(DEFAULT_TRANSLATION);
  const [open, setOpen] = useState(false);
  useEffect(() => { const c = loadChoice(); if ((LENGTHS as readonly number[]).includes(c.minutes)) choose(c); setId(chosenTranslation(all)); }, []);
  const pick = (c: { minutes: Minutes; aloud: boolean }) => { choose(c); saveChoice(c); };

  const d = day.now, { plan } = day;
  const start = Date.UTC(d.getFullYear(), 0, 0);
  const doy = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - start) / 86_400_000);
  const names = day.people.map((p) => `${p.id}:${p.name}`).join("|");
  const [dom, month, hasVerse] = [d.getDate(), d.getMonth(), Boolean(day.verse)];
  const want = useMemo<WalkWants>(
    () => ({ bible: id, plan: plan.id, day: plan.day, reference: plan.reference, dayOfMonth: dom, month, dayOfYear: doy, verse: hasVerse, people: day.people }),
    // people are the same while their names are
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [id, plan.id, plan.day, plan.reference, dom, month, doy, hasVerse, names],
  );
  const { walk, place } = useWalk(want, minutes, aloud);
  const t = translations[id];
  const ahead = useAhead(id, localDayKey(d), d, plan.coming);
  const scripture = useSpeaker(t.iso), voice = useSpeaker(day.locale);

  const shown = useMemo<Shown[]>(() => (walk?.steps ?? []).map((step) => {
    switch (step.kind) {
      case "still": return { step, glass: "lamp-stand", name: "Be still" };
      case "psalm": case "word": case "gospel": return { step, glass: pictureFor({ title: "", reference: step.name }), name: step.name };
      case "learn": return { step, glass: "memory", name: "By heart" };
      case "prayer": return { step, glass: day.prayer.glass, name: "The prayer" };
      case "people": return { step, glass: "name-book", name: step.names.map((n) => n.name).join(", ") };
      case "nation": return { step, glass: "nations", name: day.nation.name };
      case "listen": return { step, glass: "listen", name: "Listen" };
      case "sent": return { step, glass: "home-road", name: "Go" };
    }
  }), [walk, day.prayer.glass, day.nation.name]);

  const words: WalkWords = {
    lang: t.iso, dir: t.dir, bible: t.nameEn, locale: "en",
    still: STILL, listen: LISTEN, sent: SENT,
    verse: day.verse && { ref: day.verse.ref, text: day.verse.text },
    prayer: day.prayer, nation: day.nation,
  };
  const word = walk?.steps.find((s) => s.kind === "word");
  const more = walk?.rest ? { href: `/bible/${walk.rest.book}/${walk.rest.chapter}#v${walk.rest.from}`, name: `${getBook(walk.rest.book)?.name} ${walk.rest.chapter}:${walk.rest.from}` } : null;
  const done = (s: Step) => {
    if (s.kind === "word") savePlace(walk?.rest ? { plan: plan.id, day: plan.day, book: walk.rest.book, chapter: walk.rest.chapter, verse: walk.rest.from } : null);
    day.onDone(s, s.kind === "word" && !walk?.rest);
  };

  return (
    <section className="walk-pick" aria-labelledby="walk-h">
      <h2 id="walk-h" className="font-display text-3xl leading-tight text-white md:text-4xl">How much time do you have?</h2>
      <div className="walk-minutes" role="group" aria-label="Minutes">
        {LENGTHS.map((m) => (
          <button key={m} type="button" aria-pressed={minutes === m} onClick={() => pick({ minutes: m, aloud })}>
            <b>{m}</b> <span>minutes</span>
          </button>
        ))}
      </div>
      <ol className="walk-plan" aria-label="What is in it" aria-busy={!walk}>
        {walk ? shown.map((s, i) => (
          <li key={`${minutes}-${i}`} style={{ animationDelay: `${i * 55}ms` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={glass(s.glass)} alt="" width={600} height={800} />
            <span>{s.name}</span>
          </li>
        )) : Array.from({ length: 6 }, (_, i) => <li key={i} aria-hidden><i /></li>)}
      </ol>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-primary btn-lg" disabled={!walk} onClick={() => setOpen(true)}>Begin</button>
        {scripture.can && voice.can && (
          <button type="button" className="btn btn-night btn-lg" aria-pressed={aloud} onClick={() => pick({ minutes, aloud: !aloud })}>{aloud ? "Read to me: on" : "Read it to me"}</button>
        )}
        {place && word && <p className="text-white/80">You stopped at {getBook(place.book)?.name} {place.chapter}:{place.verse}. It goes on from there.</p>}
      </div>
      {ahead && <p className="mt-4 text-base text-white/75">The next {DAYS_AHEAD === 7 ? "seven" : DAYS_AHEAD} days are on this device, so you can read without a connection.</p>}
      {open && walk && <WalkStage walk={walk} shown={shown} words={words} aloud={aloud} onStep={done} onClose={() => setOpen(false)} more={more} />}
    </section>
  );
}
