"use client";

import { Pane } from "@/components/ui/Glass";
import { pictureFor } from "@/lib/pictures";
import { nested } from "@/lib/quote";
import Link from "next/link";
import { useState } from "react";
import { todaysDevotional } from "@/data/devotional";
import { slugifyDevotional } from "@/lib/devotional-slug";
import { useToday } from "@/lib/useToday";
import ScriptureRef from "@/components/ScriptureRef";

export default function DailyDevotional() {
  const today = useToday();
  const entry = todaysDevotional(today);
  const permalink = `/devotional/${slugifyDevotional(entry.title)}`;
  const [open, setOpen] = useState(false);

  const verseHref =
    entry.bookId && entry.chapter
      ? entry.verse
        ? `/verse/${entry.bookId}/${entry.chapter}/${entry.verse}`
        : `/bible/${entry.bookId}/${entry.chapter}`
      : null;

  return (
    <div className="card grid overflow-hidden md:grid-cols-[17rem_minmax(0,1fr)]">
      <Pane name={pictureFor(entry)} className="aspect-[16/8] md:aspect-auto md:h-full" />
      <div className="p-6 md:p-9">
      <div className="eyebrow">Five minutes: today&apos;s devotional</div>

      <h2 className="mt-1.5 font-display text-3xl md:text-4xl text-ink-900 leading-tight">
        {entry.title}
      </h2>

      <blockquote className="mt-4 border-l-4 border-flame-300 pl-4 italic text-ink-800 leading-relaxed">
        &ldquo;{nested(entry.verseText)}&rdquo;
        <span className="block mt-1 not-italic text-sm text-ink-500">
          — <ScriptureRef reference={entry.reference} />
        </span>
      </blockquote>

      <p className="mt-5 prose-scripture text-ink-800 leading-relaxed">{entry.body}</p>

      {open && (
        <div className="mt-5 rounded-2xl border border-flame-200 bg-flame-50/40 p-4">
          <div className="text-[13px] text-flame-700 mb-1">
            A prayer
          </div>
          <p className="italic text-ink-800 leading-relaxed">{entry.prayer}</p>
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          onClick={() => setOpen((v) => !v)}
          className="bg-ink-900 text-ink-50 min-h-[2.5rem] inline-flex items-center px-4 py-1.5 text-[15px] hover:bg-flame-700"
        >
          {open ? "Hide the prayer" : "Pray with this"}
        </button>
        {verseHref && (
          <Link
            href={verseHref}
            className="border border-ink-300 min-h-[2.5rem] inline-flex items-center px-4 py-1.5 text-[15px] text-ink-800 hover:border-ink-900"
          >
            Open passage →
          </Link>
        )}
        <Link
          href="/secret-place"
          className="border border-ink-300 min-h-[2.5rem] inline-flex items-center px-4 py-1.5 text-[15px] text-ink-800 hover:border-ink-900"
        >
          Journal this in my Secret Place
        </Link>
        <Link
          href={permalink}
          className="border border-ink-300 min-h-[2.5rem] inline-flex items-center px-4 py-1.5 text-[15px] text-ink-800 hover:border-ink-900"
        >
          Its own page
        </Link>
        <Link
          href="/devotional"
          className="border border-ink-300 min-h-[2.5rem] inline-flex items-center px-4 py-1.5 text-[15px] text-ink-800 hover:border-ink-900 ml-auto"
        >
          Library →
        </Link>
      </div>

      <p className="mt-4 text-[15px] leading-relaxed text-ink-600">
        Verse from the World English Bible. For the classic English daily devotional, Charles Spurgeon&apos;s{" "}
        <em>Morning &amp; Evening</em> is free in full at{" "}
        <a
          href="https://www.ccel.org/ccel/spurgeon/morneve.html"
          rel="noopener"
          target="_blank"
          className="underline hover:text-flame-700"
        >
          ccel.org
        </a>
        .
      </p>
      </div>
    </div>
  );
}
