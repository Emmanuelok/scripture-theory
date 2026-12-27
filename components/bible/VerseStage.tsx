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
  if (n <= 60) return "text-[2.2rem] leading-[1.18] md:text-6xl md:leading-[1.12]";
  if (n <= 150) return "text-[1.7rem] leading-[1.28] md:text-[2.6rem] md:leading-[1.22]";
  if (n <= 300) return "text-[1.4rem] leading-[1.4] md:text-[2rem] md:leading-[1.32]";
  return "text-[1.2rem] leading-[1.5] md:text-2xl md:leading-[1.45]";
}

/**
 * The verse itself, set large in the hall beside its book's window. The neighbouring verses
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
    "inline-flex min-h-[2.75rem] items-center gap-2 text-base text-white/80 hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/40";

  return (
    <figure ref={stage} className="rise" style={{ touchAction: "pan-y pinch-zoom" }}>
      <h1 className="font-display text-[1.7rem] leading-tight text-[rgb(var(--gold))] md:text-4xl">{reference}</h1>
      <blockquote lang="en" style={{ fontFamily: "var(--font-serif)" }} className={`mt-4 text-pretty tracking-[-0.005em] text-white ${sizeFor(text)}`}>
        {text}
      </blockquote>
      <figcaption className="mt-5 text-base text-ink-600">{abbrev}</figcaption>
      <nav aria-label="Verses either side" className="mt-5 flex flex-wrap gap-x-8 gap-y-1">
        {prev && (
          <Link href={prev.href} className={step}>
            <Icon id="arrow-left" size={18} /> {prev.label}
          </Link>
        )}
        {next && (
          <Link href={next.href} className={step}>
            {next.label} <Icon id="arrow-right" size={18} />
          </Link>
        )}
      </nav>
    </figure>
  );
}
