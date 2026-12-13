"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { Icon } from "@/components/bible/icons";
import { useChapterNav } from "@/components/bible/useChapterNav";

export type VerseStep = { href: string; label: string };

/** Short verses can be set large; a long one has to stay readable on a phone. */
function sizeFor(text: string): string {
  const n = text.length;
  if (n <= 60) return "text-[2.1rem] leading-[1.18] md:text-6xl md:leading-[1.1]";
  if (n <= 150) return "text-[1.7rem] leading-[1.28] md:text-[2.6rem] md:leading-[1.22]";
  if (n <= 300) return "text-[1.4rem] leading-[1.4] md:text-[2rem] md:leading-[1.32]";
  return "text-[1.2rem] leading-[1.5] md:text-2xl md:leading-[1.45]";
}

/**
 * The verse itself, set alone on a night card. The neighbouring verses
 * are one tap, one arrow key or one swipe away.
 */
export default function VerseStage({
  reference,
  abbrev,
  text,
  prev,
  next,
}: {
  reference: string;
  abbrev: string;
  text: string;
  prev: VerseStep | null;
  next: VerseStep | null;
}) {
  const router = useRouter();
  const stage = useRef<HTMLElement>(null);

  useChapterNav({
    onPrev: prev ? () => router.push(prev.href) : undefined,
    onNext: next ? () => router.push(next.href) : undefined,
    swipeRef: stage,
  });

  const step =
    "grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[0.06] text-white/80 transition-colors hover:border-white/40 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/40";

  return (
    <figure
      ref={stage}
      className="surface-night rise relative overflow-hidden rounded-[2rem] border shadow-lift"
      style={{ touchAction: "pan-y pinch-zoom" }}
    >
      <span aria-hidden className="night-wash" />
      <span
        aria-hidden
        className="pointer-events-none absolute -top-2 left-5 select-none font-serif text-[8rem] leading-none text-white/[0.07] md:left-10 md:text-[12rem]"
      >
        &ldquo;
      </span>

      <div className="relative px-6 pb-5 pt-12 md:px-14 md:pb-7 md:pt-20">
        <blockquote
          lang="en"
          className={`text-pretty font-serif tracking-[-0.005em] text-white ${sizeFor(text)}`}
        >
          {text}
        </blockquote>

        <figcaption className="mt-9 flex items-center gap-3 border-t border-white/10 pt-4 md:mt-12">
          {prev ? (
            <Link href={prev.href} className={step} aria-label={`Previous verse, ${prev.label}`} title={prev.label}>
              <Icon id="chevron-left" size={18} />
            </Link>
          ) : (
            <span aria-hidden className="h-11 w-11 shrink-0" />
          )}
          <span className="min-w-0 flex-1 text-center">
            <span className="block truncate font-serif text-lg leading-tight text-white md:text-xl">
              {reference}
            </span>
            <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-[0.22em] text-[rgb(var(--gold-bright))]">
              {abbrev}
            </span>
          </span>
          {next ? (
            <Link href={next.href} className={step} aria-label={`Next verse, ${next.label}`} title={next.label}>
              <Icon id="chevron-right" size={18} />
            </Link>
          ) : (
            <span aria-hidden className="h-11 w-11 shrink-0" />
          )}
        </figcaption>
      </div>
    </figure>
  );
}
