"use client";

import Link from "next/link";
import { ScriptureQuote } from "@/components/practice/parts";
import { Arch } from "@/components/ui/Glass";
import { todaysDevotional } from "@/data/devotional";
import { slugifyDevotional } from "@/lib/devotional-slug";
import { pictureFor } from "@/lib/pictures";
import { useReaderDay } from "@/lib/useToday";

/** The meditation for the reader's own day. */
export default function TodaysMeditation({ made }: { made: string }) {
  const entry = todaysDevotional(useReaderDay(made));
  return (
      <article className="surface-night mt-12 grid items-center gap-8 border p-7 md:grid-cols-[minmax(0,1fr)_14rem] md:gap-12 md:p-10">
        <div className="relative max-w-[38rem]">
          <div className="text-sm font-medium text-[rgb(var(--gold-bright))]">
            Today's meditation
          </div>
          <h2 className="mt-3 text-balance font-serif text-3xl leading-tight text-white md:text-[2.6rem]">
            {entry.title}
          </h2>
          <ScriptureQuote
            tone="night"
            size="sm"
            className="mt-5 border-l-2 border-[rgb(var(--gold)/0.6)] pl-4"
            text={entry.verseText}
            reference={entry.reference}
          />
          <p className="mt-5 line-clamp-3 text-lg leading-relaxed text-white/80">{entry.body}</p>
          <Link href={`/devotional/${slugifyDevotional(entry.title)}`} className="btn btn-primary mt-7">
            Read today's meditation
            <span aria-hidden>→</span>
          </Link>
        </div>
        <Arch
          name={pictureFor({ title: entry.title, reference: entry.reference })}
          eager
          className="order-first w-36 md:order-none md:w-full"
        />
      </article>
  );
}
