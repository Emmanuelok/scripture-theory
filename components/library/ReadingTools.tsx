"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronIcon, PrintIcon } from "@/components/library/icons";

/* Reading aids for the long-form pages: collapse a long passage, expand
   or collapse them all at once, and print the page cleanly. */

const EXPAND_ALL = "scripture-theory:reading-expand-all";

/** Send every <ReadMore> on the page open (true) or closed (false). */
export function setAllExpanded(open: boolean) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(EXPAND_ALL, { detail: { open } }));
}

/**
 * ReadMore — shows the first part of a long block with a soft fade and a
 * button to open the rest. Short blocks are left alone. Always printed in
 * full.
 */
export function ReadMore({
  children,
  collapsedHeight = 300,
  more = "Read it all",
  less = "Show less",
  fade = "card",
  defaultOpen = false,
}: {
  children: ReactNode;
  /** Height in px of the collapsed preview. */
  collapsedHeight?: number;
  more?: string;
  less?: string;
  /** The surface behind the text, so the fade matches it. */
  fade?: "card" | "subtle" | "page";
  defaultOpen?: boolean;
}) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(defaultOpen);
  const [needed, setNeeded] = useState(true);

  // Don't offer "read more" for something that already fits.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setNeeded(el.scrollHeight > collapsedHeight + 96);
    check();
    if (!("ResizeObserver" in window)) return;
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [collapsedHeight]);

  useEffect(() => {
    const onAll = (e: Event) => setOpen(Boolean((e as CustomEvent<{ open: boolean }>).detail?.open));
    window.addEventListener(EXPAND_ALL, onAll);
    return () => window.removeEventListener(EXPAND_ALL, onAll);
  }, []);

  const collapsed = needed && !open;
  const from = fade === "page" ? "from-ink-50" : fade === "subtle" ? "from-card-subtle" : "from-card";

  return (
    <div>
      <div
        id={id}
        ref={ref}
        className="relative overflow-hidden print:!max-h-none"
        style={collapsed ? { maxHeight: collapsedHeight } : undefined}
      >
        {children}
        {collapsed && (
          <div aria-hidden className={`pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t ${from} to-transparent print:hidden`} />
        )}
      </div>
      {needed && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={id}
          className="no-print btn btn-outline btn-sm mt-4 !min-h-[2.75rem] md:!min-h-0"
        >
          {open ? less : more}
          <ChevronIcon size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      )}
    </div>
  );
}

/** "Expand all / Collapse all" for a page of ReadMore blocks. */
export function ExpandAllButton({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        setAllExpanded(!open);
        setOpen(!open);
      }}
      aria-pressed={open}
      className={`btn btn-ghost btn-sm ${className}`}
    >
      <ChevronIcon size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      {open ? "Collapse all" : "Expand all"}
    </button>
  );
}

/** Opens everything first, so the printout is the whole page. */
export function PrintButton({ label = "Print", className = "btn btn-ghost btn-sm" }: { label?: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        setAllExpanded(true);
        // Let the expanded blocks render before the print dialog freezes the page.
        window.setTimeout(() => window.print(), 80);
      }}
      className={`no-print ${className}`}
    >
      <PrintIcon size={14} />
      {label}
    </button>
  );
}
