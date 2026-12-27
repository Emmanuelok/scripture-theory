"use client";

import Link from "next/link";
import { useState } from "react";
import type { DailyVerse } from "@/data/daily-verses";
import { translations, type TranslationId } from "@/data/bible/translations";
import type { MemoryRecord } from "@/lib/profile";
import { versePictures } from "@/lib/pictures";
import { formatReference } from "@/lib/reference";
import { getBook } from "@/data/bible/canon";
import { glass } from "@/lib/windows";

const nameOf = (v: DailyVerse) => formatReference(getBook(v.bookId)?.name ?? v.bookId, { chapter: v.chapter, verse: v.verse }, { chapter: v.chapter, verse: v.verseEnd ?? v.verse });
const windowOf = (v: DailyVerse) => versePictures(`${getBook(v.bookId)?.name} ${v.chapter}`, v.text)[0];

/** One verse for everybody on the same date, with the six days before it for whoever was away. */
export default function VerseOfTheDay({ week, record }: { week: { date: string; verse: DailyVerse }[]; record?: MemoryRecord }) {
  const [at, setAt] = useState(0);
  const day = week[Math.min(at, week.length - 1)];
  if (!day) return null;
  const v = day.verse;
  const long = v.text.length > 190 ? "text-[1.45rem] md:text-[1.9rem]" : v.text.length > 95 ? "text-[1.7rem] md:text-[2.4rem]" : "text-[2.05rem] md:text-[3.1rem]";
  return (
    <section className="day-verse nave" data-theme="dark" aria-labelledby="votd">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img key={day.date} src={glass(windowOf(v))} alt="" width={600} height={800} loading="lazy" className="day-verse-glass" />
      <div className="min-w-0" aria-live="polite">
        <h2 id="votd" className="font-sans text-base font-medium tracking-normal text-[rgb(var(--gold))]">{at === 0 ? "Verse of the day" : when(day.date, "long")}</h2>
        <blockquote className={`mt-3 text-balance font-serif leading-[1.32] text-white ${long}`}>&ldquo;{v.text}&rdquo;</blockquote>
        <p className="mt-4 text-lg text-white">{nameOf(v)}{v.translation && <span className="text-white/70">, {translations[v.translation as TranslationId]?.nameEn ?? v.translation}</span>}</p>
        <div className="mt-6 flex flex-wrap gap-2.5">
          <Link href={`/verse/${v.bookId}/${v.chapter}/${v.verse}`} className="btn btn-primary">Open the verse</Link>
          <Link href={`/memory?verse=${v.id}#practice`} className="btn btn-night">{at === 0 && record ? (record.level === "mastered" ? "You know it by heart" : "Go on learning it") : "Learn it by heart"}</Link>
        </div>
      </div>
      {week.length > 1 && (
        <ol className="day-verse-week" aria-label="The past week">
          {week.map((d, i) => (
            <li key={d.date}>
              <button type="button" aria-pressed={i === at} onClick={() => setAt(i)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={glass(windowOf(d.verse))} alt="" width={600} height={800} loading="lazy" />
                <span>{i === 0 ? "Today" : when(d.date, "short")}</span>
                <span className="sr-only">{nameOf(d.verse)}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function when(date: string, weekday: "long" | "short"): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday });
}
