"use client";

import { useRef } from "react";
import { Glyph } from "@/components/ui/Glyph";
import { CloseIcon } from "@/components/library/icons";

/**
 * The filter box used across the reference pages: a labelled search input
 * with a live result count, a clear button and Esc to clear. ("/" is left
 * alone — it already opens the site-wide search.)
 */
export default function SearchField({
  id,
  label,
  value,
  onChange,
  placeholder,
  count,
  size = "md",
  autoFocus = false,
  className = "",
}: {
  id: string;
  /** Read by screen readers; the placeholder is not a label. */
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  /** e.g. "12 of 370" — announced politely as it changes. */
  count?: string;
  size?: "md" | "lg";
  autoFocus?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);

  const lg = size === "lg";

  return (
    <div className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Glyph
        id="search"
        size={lg ? 19 : 17}
        strokeWidth={1.8}
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-ink-400 ${lg ? "left-4" : "left-3.5"}`}
      />
      <input
        ref={ref}
        id={id}
        type="search"
        inputMode="search"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="search"
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && value) {
            e.preventDefault();
            onChange("");
          }
        }}
        placeholder={placeholder}
        className={[
          "input !rounded-full [&::-webkit-search-cancel-button]:hidden",
          lg ? "!py-3.5 !pl-12 text-base shadow-soft" : "!py-2.5 !pl-10 text-[15px]",
          count || value ? (lg ? "!pr-36" : "!pr-32") : "!pr-4",
        ].join(" ")}
      />
      <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
        {count && (
          <span className="pointer-events-none tabular whitespace-nowrap px-1 text-xs text-ink-500" aria-live="polite">
            {count}
          </span>
        )}
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange("");
              ref.current?.focus();
            }}
            aria-label="Clear the filter"
            className="grid h-8 w-8 place-items-center rounded-full text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-900"
          >
            <CloseIcon size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
