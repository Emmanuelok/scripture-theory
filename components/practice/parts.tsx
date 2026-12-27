import { nested } from "@/lib/quote";
import { Arch } from "@/components/ui/Glass";
import Link from "next/link";
import type { KeyboardEvent, ReactNode } from "react";
import { Glyph, type GlyphId } from "@/components/ui/Glyph";
import { referenceHref } from "@/lib/reference";

/* ──────────────────────────────────────────────────────────────────
   Small pieces shared by the practice pages, so a prayer card, a
   choice, a tab row or a "this stays on your device" note looks and
   behaves the same on every one of them. No hooks — usable anywhere.
────────────────────────────────────────────────────────────────── */

/** A Scripture set as a quotation; the reference links to the passage. */
export function ScriptureQuote({
  text,
  reference,
  size = "md",
  tone = "light",
  className = "",
}: {
  text: ReactNode;
  reference?: string;
  size?: "sm" | "md" | "lg";
  tone?: "light" | "night";
  className?: string;
}) {
  const href = reference ? referenceHref(reference) : null;
  const scale =
    size === "lg"
      ? "text-2xl leading-snug md:text-[1.9rem] md:leading-[1.3]"
      : size === "sm"
        ? "text-base leading-relaxed"
        : "text-xl leading-snug md:text-2xl";
  const night = tone === "night";
  return (
    <figure className={className}>
      <blockquote className={`font-serif italic ${scale} ${night ? "text-white" : "text-ink-900"}`}>
        &ldquo;{typeof text === "string" ? nested(text) : text}&rdquo;
      </blockquote>
      {reference && (
        <figcaption className={`mt-2 text-xs ${night ? "text-white/65" : "text-ink-500"}`}>
          {href ? (
            <Link
              href={href}
              className={`group inline-flex items-center gap-2 ${night ? "hover:text-white" : "hover:text-flame-700"}`}
            >
              <span aria-hidden className={`h-px w-5 ${night ? "bg-[rgb(var(--gold))]" : "bg-flame-500/60"}`} />
              <span className="link-underline">{reference}</span>
            </Link>
          ) : (
            <span className="inline-flex items-center gap-2">
              <span aria-hidden className={`h-px w-5 ${night ? "bg-[rgb(var(--gold))]" : "bg-flame-500/60"}`} />
              {reference}
            </span>
          )}
        </figcaption>
      )}
    </figure>
  );
}

/** The always-dark card used for the prayer / liturgy at the heart of a practice. */
export function NightCard({
  eyebrow,
  title,
  as: Heading = "h2",
  children,
  className = "",
  glass,
}: {
  /** A window to stand beside the words. */
  glass?: string;
  eyebrow?: ReactNode;
  title?: ReactNode;
  as?: "h2" | "h3";
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`surface-night relative overflow-hidden border p-6 md:p-10 ${
        glass ? "lg:grid lg:grid-cols-[minmax(0,1fr)_14rem] lg:items-center lg:gap-10" : ""
      } ${className}`}
    >
      <div className="relative">
        {eyebrow && (
          <div className="text-[13px] font-medium text-[rgb(var(--gold-bright))]">
            {eyebrow}
          </div>
        )}
        {title && (
          <Heading className="mt-2 text-balance font-serif text-3xl leading-tight text-white md:text-4xl">
            {title}
          </Heading>
        )}
        {children}
      </div>
      {glass && <Arch name={glass} className="hidden w-full lg:block" />}
    </section>
  );
}

/** A choice you can press: a card that shows whether it is selected. */
export function SelectCard({
  selected,
  onClick,
  title,
  sub,
  meta,
  mark = false,
  className = "",
  children,
}: {
  selected: boolean;
  onClick: () => void;
  title: ReactNode;
  sub?: ReactNode;
  /** Small label on the right (e.g. "Now"). */
  meta?: ReactNode;
  /** Show a tick / plus on the right, for add-to-a-list choices. */
  mark?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`group flex min-h-[52px] w-full items-start gap-3 rounded-2xl border p-4 text-left transition-[border-color,background-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/25 ${
 selected
 ? "border-flame-500 bg-flame-50 "
 : "border-ink-200 bg-card hover:border-flame-500/60 "
 } ${className}`}
    >
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline justify-between gap-x-2">
          <span className="font-serif text-[1.05rem] leading-snug text-ink-900">{title}</span>
          {meta && (
            <span className="text-[13px] font-medium text-flame-700">{meta}</span>
          )}
        </span>
        {sub && <span className="mt-1 block text-xs leading-relaxed text-ink-500">{sub}</span>}
        {children}
      </span>
      {mark && (
        <span
          aria-hidden
          className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs transition-colors ${
            selected
              ? "border-flame-600 bg-flame-600 text-[rgb(var(--on-flame))]"
              : "border-ink-300 text-ink-400 group-hover:border-flame-500 group-hover:text-flame-700"
          }`}
        >
          {selected ? "✓" : "+"}
        </span>
      )}
    </button>
  );
}

/**
 * A row of tabs. Arrow keys move between them, Home / End jump to the
 * ends; on a narrow screen the row scrolls sideways instead of wrapping.
 */
export function Segmented<T extends string>({
  items,
  value,
  onChange,
  label,
  className = "",
}: {
  items: { id: T; label: ReactNode; count?: number }[];
  value: T;
  onChange: (id: T) => void;
  /** Accessible name for the group. */
  label: string;
  className?: string;
}) {
  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const at = items.findIndex((i) => i.id === value);
    const to =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? items.length - 1
          : (at + (e.key === "ArrowRight" ? 1 : -1) + items.length) % items.length;
    onChange(items[to].id);
    const tabs = e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    tabs[to]?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={onKey}
      className={`scrollbar-none -mx-5 flex gap-1.5 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0 ${className}`}
    >
      {items.map((item) => {
        const on = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(item.id)}
            className={`chip min-h-[40px] shrink-0 !px-4 !text-sm ${on ? "chip-active" : ""}`}
          >
            {item.label}
            {item.count !== undefined && (
              <span className={`tabular text-xs ${on ? "opacity-70" : "text-ink-400"}`}>{item.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** A quiet line saying where your words live. */
export function KeptNote({
  children,
  glyph = "key",
  className = "",
}: {
  children: ReactNode;
  glyph?: GlyphId;
  className?: string;
}) {
  return (
    <p className={`flex items-start gap-2 text-xs leading-relaxed text-ink-500 ${className}`}>
      <Glyph id={glyph} size={14} strokeWidth={1.6} className="mt-0.5 shrink-0 text-flame-700" />
      <span>{children}</span>
    </p>
  );
}

/** A labelled form field; pass the control as children. */
export function Field({
  label,
  hint,
  htmlFor,
  children,
  className = "",
}: {
  label: ReactNode;
  hint?: ReactNode;
  htmlFor: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="eyebrow block">
        {label}
      </label>
      {hint && <p className="mt-1 text-xs text-ink-500">{hint}</p>}
      <div className="mt-2">{children}</div>
    </div>
  );
}

/** The overview of a guided practice before it begins: its steps, in order. */
export function StepList({ steps }: { steps: { label: ReactNode; sub?: ReactNode }[] }) {
  return (
    <ol className="scrollbar-none -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:grid sm:grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))] sm:overflow-visible sm:px-0">
      {steps.map((s, i) => (
        <li
          key={i}
          className="w-[8.5rem] shrink-0 rounded-2xl border border-ink-200 bg-card-subtle p-4 sm:w-auto"
        >
          <div className="tabular font-serif text-2xl leading-none text-flame-700">
            {String(i + 1).padStart(2, "0")}
          </div>
          <div className="mt-2 font-serif leading-snug text-ink-900">{s.label}</div>
          {s.sub && <div className="mt-1 text-xs leading-relaxed text-ink-500">{s.sub}</div>}
        </li>
      ))}
    </ol>
  );
}

/** Heading for a step inside the focus room. */
export function StepTitle({ eyebrow, children }: { eyebrow: ReactNode; children?: ReactNode }) {
  return (
    <>
      <div className="eyebrow flex items-center gap-2.5">
        <span aria-hidden className="h-px w-6 bg-flame-500/70" />
        {eyebrow}
      </div>
      {children && (
        <h2 className="mt-4 text-balance font-serif text-[1.7rem] leading-snug text-ink-900 md:text-4xl md:leading-tight">
          {children}
        </h2>
      )}
    </>
  );
}

/** Roomy writing area used in the focus room and the journals. */
export const WRITING =
  "input min-h-[9rem] resize-y font-serif text-[1.05rem] leading-relaxed placeholder:font-sans placeholder:text-[0.95rem]";
