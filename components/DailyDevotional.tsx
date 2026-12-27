"use client";

import WideCard from "@/components/today/WideCard";
import { pictureFor } from "@/lib/pictures";
import Link from "next/link";
import { useState } from "react";
import { todaysDevotional } from "@/data/devotional";
import { slugifyDevotional } from "@/lib/devotional-slug";
import { calendarDay } from "@/lib/date-helpers";
import { useToday } from "@/lib/useToday";
import ScriptureRef from "@/components/ScriptureRef";

export default function DailyDevotional() {
  const today = useToday();
  const entry = todaysDevotional(calendarDay(today));
  const permalink = `/devotional/${slugifyDevotional(entry.title)}`;
  const [open, setOpen] = useState(false);

  const verseHref =
    entry.bookId && entry.chapter
      ? entry.verse
        ? `/verse/${entry.bookId}/${entry.chapter}/${entry.verse}`
        : `/bible/${entry.bookId}/${entry.chapter}`
      : null;

  return (
    <WideCard
      glass={pictureFor(entry)}
      label="Today’s devotional"
      title={entry.title}
      quote={{ text: entry.verseText, ref: <ScriptureRef reference={entry.reference} /> }}
      actions={
        <>
          <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="btn btn-primary">{open ? "Hide the prayer" : "Pray with this"}</button>
          {verseHref && <Link href={verseHref} className="btn btn-outline">Open the passage</Link>}
          <Link href={permalink} className="btn btn-outline">Read it on its own page</Link>
          <Link href="/secret-place" className="btn btn-ghost">Write about it</Link>
          <Link href="/devotional" className="btn btn-ghost">All devotionals</Link>
        </>
      }
    >
      <p>{entry.body}</p>
      {open && <p className="mt-5 border-s-4 border-[rgb(var(--gold))] ps-4 font-serif text-xl leading-[1.5] text-ink-900">{entry.prayer}</p>}
    </WideCard>
  );
}
