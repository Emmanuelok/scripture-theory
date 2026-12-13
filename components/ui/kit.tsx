import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Glyph, type GlyphId } from "@/components/ui/Glyph";
import { referenceHref } from "@/lib/reference";

/* ──────────────────────────────────────────────────────────────────
   The kit — small layout primitives shared by every section.

   All of these are plain components with no hooks, so they work from
   server and client components alike. Interactive pieces (Tile,
   SaveButton, CountUp) live in their own files.
────────────────────────────────────────────────────────────────── */

/** Page shell: consistent width + rhythm. */
export function Page({
  children,
  width = "wide",
  className = "",
}: {
  children: ReactNode;
  width?: "narrow" | "prose" | "wide";
  className?: string;
}) {
  const w = width === "narrow" ? "max-w-3xl" : width === "prose" ? "max-w-4xl" : "max-w-6xl";
  return <div className={`mx-auto ${w} px-5 py-10 md:py-16 ${className}`}>{children}</div>;
}

/** Fade-and-settle when scrolled into view. Safe without JS. */
export function Reveal({
  children,
  delay = 0,
  className = "",
  as: As = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "section" | "li" | "article";
}) {
  const style = delay ? ({ "--reveal-delay": `${delay}ms` } as CSSProperties) : undefined;
  return (
    <As className={`reveal ${className}`} style={style}>
      {children}
    </As>
  );
}

/** A titled block of a page, with an optional action on the right. */
export function Section({
  eyebrow,
  title,
  intro,
  action,
  children,
  id,
  className = "",
}: {
  eyebrow?: ReactNode;
  title?: ReactNode;
  intro?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <section id={id} className={`mt-16 scroll-mt-24 md:mt-20 ${className}`}>
      {(eyebrow || title || action) && (
        <div className="reveal mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            {eyebrow && <div className="eyebrow">{eyebrow}</div>}
            {title && (
              <h2 className="mt-2 text-balance font-serif text-3xl leading-tight tracking-tight text-ink-900 md:text-4xl">
                {title}
              </h2>
            )}
            {intro && <p className="mt-3 max-w-2xl leading-relaxed text-ink-600">{intro}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

/** "See all →" style link used in section headers. */
export function MoreLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-1.5 text-sm font-medium text-flame-700 hover:text-flame-800"
    >
      <span className="link-underline">{children}</span>
      <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-0.5">
        →
      </span>
    </Link>
  );
}

/**
 * ScriptureBand — the closing (or opening) word. A night surface with a
 * large serif verse; the reference links to the passage.
 */
export function ScriptureBand({
  text,
  reference,
  eyebrow,
  children,
  className = "",
}: {
  text: ReactNode;
  reference?: string;
  eyebrow?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  const href = reference ? referenceHref(reference) : null;
  return (
    <figure
      className={`surface-night reveal relative mt-16 overflow-hidden rounded-[2rem] border px-6 py-12 text-center md:mt-24 md:px-16 md:py-20 ${className}`}
    >
      <span aria-hidden className="night-wash" />
      <span
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-6 -translate-x-1/2 select-none font-serif text-[7rem] leading-none text-white/[0.06] md:text-[10rem]"
      >
        &ldquo;
      </span>
      <div className="relative mx-auto max-w-3xl">
        {eyebrow && (
          <div className="text-[11px] font-medium uppercase tracking-[0.22em] text-[rgb(var(--gold-bright))]">
            {eyebrow}
          </div>
        )}
        <blockquote className="mt-4 text-balance font-serif text-2xl leading-snug text-white md:text-[2.1rem] md:leading-[1.25]">
          {text}
        </blockquote>
        {reference && (
          <figcaption className="mt-6 text-sm text-white/70">
            {href ? (
              <Link href={href} className="group inline-flex items-center gap-2 hover:text-white">
                <span aria-hidden className="h-px w-6 bg-[rgb(var(--gold))]" />
                <span className="link-underline">{reference}</span>
              </Link>
            ) : (
              <span className="inline-flex items-center gap-2">
                <span aria-hidden className="h-px w-6 bg-[rgb(var(--gold))]" />
                {reference}
              </span>
            )}
          </figcaption>
        )}
        {children && <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>}
      </div>
    </figure>
  );
}

/** A compact, tappable row: glyph · title · one line · arrow. */
export function LinkCard({
  href,
  title,
  desc,
  glyph,
  badge,
  className = "",
}: {
  href: string;
  title: ReactNode;
  desc?: ReactNode;
  glyph?: GlyphId;
  badge?: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`card card-hover group flex items-start gap-4 p-4 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/25 md:p-5 ${className}`}
    >
      {glyph && (
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-flame-50 text-flame-700 transition-colors duration-300 group-hover:bg-flame-600 group-hover:text-[rgb(var(--on-flame))]">
          <Glyph id={glyph} size={20} strokeWidth={1.6} />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-serif text-lg leading-snug text-ink-900">{title}</span>
          {badge && <span className="chip chip-flame !px-2 !py-0.5 text-[10px] uppercase tracking-wider">{badge}</span>}
        </span>
        {desc && <span className="mt-1 block text-sm leading-relaxed text-ink-600">{desc}</span>}
      </span>
      <span
        aria-hidden
        className="mt-1 text-ink-300 transition-all duration-300 group-hover:translate-x-1 group-hover:text-flame-600"
      >
        →
      </span>
    </Link>
  );
}

/** A big number with a small label. */
export function Stat({
  value,
  label,
  hint,
  className = "",
}: {
  value: ReactNode;
  label: ReactNode;
  hint?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`min-w-0 ${className}`}>
      <div className="tabular font-serif text-4xl leading-none text-ink-900 md:text-5xl">{value}</div>
      <div className="mt-2 text-[11px] font-medium uppercase tracking-[0.18em] text-ink-500">{label}</div>
      {hint && <div className="mt-1 text-xs text-ink-500">{hint}</div>}
    </div>
  );
}

/** What to show when a list has nothing in it yet. */
export function EmptyState({
  glyph = "sparkles",
  title,
  children,
  action,
}: {
  glyph?: GlyphId;
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="card-subtle flex flex-col items-center px-6 py-14 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-full bg-flame-50 text-flame-700">
        <Glyph id={glyph} size={26} strokeWidth={1.5} />
      </span>
      <h3 className="mt-5 font-serif text-2xl text-ink-900">{title}</h3>
      {children && <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-600">{children}</p>}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}

/** A night panel for hero asides and feature callouts. */
export function NightPanel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`surface-night relative overflow-hidden rounded-[2rem] border p-6 shadow-lift md:p-8 ${className}`}>
      <span aria-hidden className="night-wash" />
      <div className="relative">{children}</div>
    </div>
  );
}
