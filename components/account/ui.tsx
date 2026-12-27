"use client";

import { useId, useState, type ReactNode } from "react";

/* Small pieces shared by the account screens, built from the existing kit. */

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`card p-6 md:p-8 ${className}`}>{children}</section>;
}

export function Note({ children, tone = "plain" }: { children: ReactNode; tone?: "plain" | "problem" }) {
  if (!children) return null;
  return (
    <p
      role={tone === "problem" ? "alert" : "status"}
      className={`mt-4 rounded-2xl border px-4 py-3 text-sm leading-relaxed ${
        tone === "problem" ? "border-flame-500/60 bg-flame-50 text-ink-900" : "border-ink-200 bg-card-subtle text-ink-800"
      }`}
    >
      {children}
    </p>
  );
}

export function TextField({
  label,
  value,
  onChange,
  hint,
  type = "text",
  secret = false,
  ...rest
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: ReactNode;
  type?: string;
  /** A passphrase or key: hidden, with a button to show it. */
  secret?: boolean;
  autoComplete?: string;
  required?: boolean;
  maxLength?: number;
  inputMode?: "text" | "email" | "none";
  autoCapitalize?: string;
  spellCheck?: boolean;
}) {
  const id = useId();
  const [shown, setShown] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-ink-800">
        {label}
      </label>
      <div className="mt-1.5 flex items-stretch gap-2">
        {/* 16px text so a phone doesn't zoom the page on focus. */}
        <input
          id={id}
          type={secret && !shown ? "password" : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className="input min-w-0 flex-1 text-base"
          {...(secret ? { autoCapitalize: "none", spellCheck: false } : {})}
          {...rest}
        />
        {secret && (
          <button type="button" onClick={() => setShown((s) => !s)} aria-pressed={shown} className="btn btn-outline btn-sm shrink-0">
            {shown ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs leading-relaxed text-ink-500">
          {hint}
        </p>
      )}
    </div>
  );
}

export function TickBox({ checked, onChange, children, required }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode; required?: boolean }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-ink-200 bg-card-subtle p-4 text-sm leading-relaxed text-ink-800">
      <input
        type="checkbox"
        checked={checked}
        required={required}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-5 w-5 shrink-0 accent-[rgb(var(--flame-600))]"
      />
      <span className="min-w-0">{children}</span>
    </label>
  );
}
