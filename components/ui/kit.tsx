import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Glyph, type GlyphId } from "@/components/ui/Glyph";
import { referenceHref } from "@/lib/reference";
import { Pane } from "@/components/ui/Glass";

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
  return <div className={`page mx-auto ${w} px-5 ${className}`}>{children}</div>;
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
      className={`surface-night reveal mt-16 flex flex-col overflow-hidden md:mt-24 md:flex-row ${className}`}
    >
      <Pane href={href ?? "/bible"} className="h-44 shrink-0 md:h-auto md:w-[36%]" />
      <div className="flex-1 px-6 py-10 md:px-12 md:py-14">
        {eyebrow && <div className="text-sm text-[rgb(var(--gold-bright))]">{eyebrow}</div>}
        <blockquote className="mt-2 text-pretty font-serif text-2xl leading-snug text-white md:text-[2rem] md:leading-[1.3]">
          {text}
        </blockquote>
        {reference && (
          <figcaption className="mt-5 text-[15px] text-[rgb(var(--gold-bright))]">
            {href ? (
              <Link href={href} className="link-underline">
                {reference}
              </Link>
            ) : (
              reference
            )}
          </figcaption>
        )}
        {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
      </div>
    </figure>
  );
}

/** A compact, tappable row: glyph · title · one line · arrow. */
export function LinkCard({
  href,
  title,
  desc,
  badge,
  className = "",
}: {
  href: string;
  title: ReactNode;
  desc?: ReactNode;
  /** Kept so older callers still type-check; the window now stands in for it. */
  glyph?: GlyphId;
  badge?: ReactNode;
  className?: string;
}) {
  return (
    <Link href={href} className={`tile tile-live group flex items-stretch bg-card ${className}`}>
      <Pane href={href} className="w-[92px] shrink-0 self-stretch" />
      <span className="min-w-0 flex-1 px-4 py-4">
        <span className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-serif text-xl leading-tight text-ink-900">{title}</span>
          {badge && <span className="text-[13px] text-flame-700">{badge}</span>}
        </span>
        {desc && <span className="mt-1 block text-[15px] leading-snug text-ink-600">{desc}</span>}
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
      <div className="tabular font-serif text-4xl leading-none text-ink-900 md:text-5xl">
        {value}
      </div>
      <div className="mt-2 text-[13px] font-medium text-ink-500">{label}</div>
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
      <span className="text-flame-700">
        <Glyph id={glyph} size={34} strokeWidth={1.5} />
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
    <div className={`surface-night night-panel relative p-6 md:p-8 ${className}`}>{children}</div>
  );
}
