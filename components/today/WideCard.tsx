import type { ReactNode } from "react";
import { Pane } from "@/components/ui/Glass";
import { nested } from "@/lib/quote";

/** A card whose window stands beside its words: the devotional, the hour and the season share it. */
export default function WideCard({ glass, label, title, quote, children, actions, corner }: {
  glass: string;
  label: string;
  title: string;
  quote?: { text: string; ref: ReactNode };
  children?: ReactNode;
  actions?: ReactNode;
  corner?: ReactNode;
}) {
  return (
    <article className="wide-card card">
      <Pane name={glass} className="wide-glass" />
      <div className="relative p-6 md:p-9">
        {corner}
        <p className="eyebrow">{label}</p>
        <h3 className="mt-1.5 text-balance font-display text-[2rem] leading-[1.08] text-ink-900 md:text-[2.6rem]">{title}</h3>
        {quote && (
          <blockquote className="mt-5 font-serif text-xl leading-[1.45] text-ink-900 md:text-[1.45rem]">
            &ldquo;{nested(quote.text)}&rdquo; <cite className="ms-1 whitespace-nowrap font-sans text-base not-italic text-ink-600">{quote.ref}</cite>
          </blockquote>
        )}
        {children && <div className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-800">{children}</div>}
        {actions && <div className="mt-6 flex flex-wrap gap-2.5">{actions}</div>}
      </div>
    </article>
  );
}
