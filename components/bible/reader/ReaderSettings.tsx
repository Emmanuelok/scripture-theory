"use client";

import Link from "next/link";
import { Icon } from "@/components/bible/icons";
import { Glyph } from "@/components/ui/Glyph";
import { FONT_SCALES, type ReaderPrefs, type VerseLayout } from "./store";

/** How the page looks: the size and shape of the words, and what stands around them. */
export default function ReaderSettings({
  prefs,
  onChange,
  has,
}: {
  prefs: ReaderPrefs;
  onChange: (p: Partial<ReaderPrefs>) => void;
  /** what the Bible in hand carries */
  has: { headings: boolean; footnotes: boolean; wordsOfJesus: boolean; voices: boolean };
}) {
  return (
    <>
      <Row label="Text size">
        <Segmented
          label="Text size"
          value={String(prefs.fontScale)}
          options={FONT_SCALES.map((s) => ({ value: String(s.value), label: s.label }))}
          onChange={(v) => onChange({ fontScale: Number(v) })}
        />
      </Row>
      <Row label="Letters">
        <Segmented
          label="Letters"
          value={prefs.typeface}
          options={[
            { value: "serif", label: "Book" },
            { value: "sans", label: "Plain" },
          ]}
          onChange={(v) => onChange({ typeface: v as ReaderPrefs["typeface"] })}
        />
      </Row>
      <Row label="Line spacing">
        <Segmented
          label="Line spacing"
          value={prefs.spacing}
          options={[
            { value: "comfortable", label: "Roomy" },
            { value: "compact", label: "Compact" },
          ]}
          onChange={(v) => onChange({ spacing: v as ReaderPrefs["spacing"] })}
        />
      </Row>
      <Row label="Verses">
        <Segmented
          label="Verse layout"
          value={prefs.layout}
          options={[
            { value: "flow", label: "As a page" },
            { value: "line", label: "One a line" },
          ]}
          onChange={(v) => onChange({ layout: v as VerseLayout })}
        />
      </Row>
      <div className="mt-2 border-t border-ink-200 pt-1">
        <Switch label="Verse numbers" on={prefs.numbers} onChange={(on) => onChange({ numbers: on })} />
        <Switch label="Headings" on={prefs.headings} disabled={!has.headings} onChange={(on) => onChange({ headings: on })} />
        <Switch label="Footnotes" on={prefs.footnotes} disabled={!has.footnotes} onChange={(on) => onChange({ footnotes: on })} />
        <Switch label="Words of Jesus in red" on={prefs.red} disabled={!has.wordsOfJesus} onChange={(on) => onChange({ red: on })} />
        <Switch label="Name who is speaking" on={prefs.voices} disabled={!has.voices} onChange={(on) => onChange({ voices: on })} />
      </div>
      <div className="mt-2 border-t border-ink-200 pt-3">
        <Link href="/bible/my" className="chip h-11">
          <Glyph id="bookmark" size={14} strokeWidth={1.8} /> My highlights and notes
        </Link>
      </div>
    </>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <span className="text-[15px] text-ink-700">{label}</span>
      {children}
    </div>
  );
}

function Switch({ label, on, disabled, onChange }: { label: string; on: boolean; disabled?: boolean; onChange: (on: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on && !disabled}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className="flex min-h-[2.75rem] w-full items-center justify-between gap-3 text-left text-[15px] text-ink-700 hover:text-ink-900 disabled:opacity-40"
    >
      {label}
      <span aria-hidden className={`relative h-6 w-11 shrink-0 border transition-colors ${on && !disabled ? "border-flame-600 bg-flame-600" : "border-ink-300 bg-card-subtle"}`}>
        <span className={`absolute top-[3px] grid h-4 w-4 place-items-center transition-[left] ${on && !disabled ? "left-[23px] bg-[rgb(var(--on-flame))] text-flame-700" : "left-[3px] bg-ink-400"}`}>
          {on && !disabled && <Icon id="check" size={11} strokeWidth={3} />}
        </span>
      </span>
    </button>
  );
}

function Segmented({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex border border-ink-200 bg-card-subtle p-0.5">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={`h-10 min-w-[2.5rem] px-2.5 text-[14px] transition-colors ${on ? "bg-ink-900 font-medium text-ink-50" : "text-ink-600 hover:text-ink-900"}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
