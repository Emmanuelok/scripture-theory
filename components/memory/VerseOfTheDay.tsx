"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MEMORY_PICK_EVENT } from "@/components/MemoryTrainer";
import { Glyph } from "@/components/ui/Glyph";
import { themeLabels, type MemoryVerse } from "@/data/memory";
import { useProfile } from "@/lib/profile";
import { toast } from "@/lib/shell";
import VerseNotifyToggle from "@/components/memory/VerseNotifyToggle";

/* ──────────────────────────────────────────────────────────────────
   The memory verse of the day, and the six days before it.

   Today's verse leads; the strip below keeps the past week in reach,
   so a missed day can still be picked up. Choosing any of them opens
   it in the trainer further down the page.
────────────────────────────────────────────────────────────────── */

type Day = { date: string; verse: MemoryVerse & { bookId: string; chapter: number; verse: number; verseEnd?: number } };

function pick(id: string) {
  window.dispatchEvent(new CustomEvent(MEMORY_PICK_EVENT, { detail: { id } }));
}

function dayLabel(date: string, index: number): string {
  if (index === 0) return "Today";
  if (index === 1) return "Yesterday";
  return new Date(`${date}T12:00:00Z`).toLocaleDateString(undefined, { weekday: "long", timeZone: "UTC" });
}

const LEVEL_LABEL: Record<string, string> = {
  reading: "Reading",
  "first-letters": "First letters",
  blanks: "Blanks",
  recited: "Recited",
  mastered: "Mastered",
};

export default function VerseOfTheDay({ days }: { days: Day[] }) {
  const { profile, mounted } = useProfile();
  const [canShare, setCanShare] = useState(false);
  useEffect(() => setCanShare(typeof navigator !== "undefined" && "share" in navigator), []);

  const [today, ...earlier] = days;
  if (!today) return null;
  const v = today.verse;
  const levelOf = (id: string) => (mounted ? profile.memory?.find((r) => r.verseId === id)?.level : undefined);
  const todayLevel = levelOf(v.id);
  const quote = `“${v.text}” — ${v.ref} (WEB)`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(quote);
      toast("Verse copied");
    } catch {
      toast("Couldn’t copy — select the text instead");
    }
  }

  async function share() {
    try {
      await navigator.share({ title: v.ref, text: quote, url: `${window.location.origin}/verse/${v.bookId}/${v.chapter}/${v.verse}` });
    } catch {
      /* closing the share sheet is not an error */
    }
  }

  return (
    <section aria-labelledby="votd-title" className="mt-12">
      <div className="surface-night reveal relative overflow-hidden rounded-[2rem] border shadow-lift">
        <span aria-hidden className="night-wash" />
        <div className="relative grid gap-8 p-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:p-10">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium uppercase tracking-[0.22em]">
              <span className="text-[rgb(var(--gold-bright))]">Today’s verse</span>
              <span className="text-white/60">{themeLabels[v.theme]}</span>
              {todayLevel && <span className="text-white/60">· {LEVEL_LABEL[todayLevel] ?? todayLevel}</span>}
            </div>
            <h2 id="votd-title" className="mt-3 font-serif text-3xl text-white md:text-4xl">
              {v.ref}
            </h2>
            <blockquote className="mt-4 max-w-2xl text-balance font-serif text-xl leading-relaxed text-white/90 md:text-2xl">
              &ldquo;{v.text}&rdquo;
            </blockquote>
            {v.why && <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/70">{v.why}</p>}
            <p className="mt-4 text-xs text-white/60">World English Bible · a new verse every day</p>
            <div className="mt-5">
              <VerseNotifyToggle />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 md:flex-col md:items-stretch">
            <a href="#practice" onClick={() => pick(v.id)} className="btn btn-primary">
              <Glyph id="memory" size={16} strokeWidth={1.8} />
              Practise it
            </a>
            <Link href={`/bible/${v.bookId}/${v.chapter}#v${v.verse}`} className="btn btn-night">
              Read in context
            </Link>
            <button type="button" onClick={copy} className="btn btn-night">
              Copy
            </button>
            {!v.verseEnd && (
              <Link href={`/verse/${v.bookId}/${v.chapter}/${v.verse}#card`} className="btn btn-night">
                Make an image
              </Link>
            )}
            {canShare && (
              <button type="button" onClick={share} className="btn btn-night">
                Share
              </button>
            )}
          </div>
        </div>
      </div>

      {earlier.length > 0 && (
        <div className="mt-6">
          <h3 className="eyebrow">Earlier this week</h3>
          <ul className="mask-fade-r -mx-5 mt-3 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 scrollbar-none md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:[mask-image:none] lg:grid-cols-6">
            {earlier.map((d, i) => {
              const level = levelOf(d.verse.id);
              return (
                <li key={d.date} className="w-56 shrink-0 snap-start md:w-auto">
                  <a
                    href="#practice"
                    onClick={() => pick(d.verse.id)}
                    className="group flex h-full flex-col rounded-2xl border border-ink-200 bg-card p-4 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-flame-500/70 hover:shadow-soft"
                  >
                    <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-500">
                      {dayLabel(d.date, i + 1)}
                    </span>
                    <span className="mt-1 font-serif text-lg text-ink-900 group-hover:text-flame-700">{d.verse.ref}</span>
                    <span className="mt-1 line-clamp-3 text-xs leading-relaxed text-ink-600">{d.verse.text}</span>
                    <span className="mt-auto pt-3 text-xs font-medium text-flame-700">
                      {level ? `${LEVEL_LABEL[level] ?? level} · keep going` : "Practise"} <span aria-hidden>→</span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
