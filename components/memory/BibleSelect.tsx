"use client";

import { translations, type TranslationId } from "@/data/bible/translations";
import { BIBLES } from "@/components/memory/store";

/** A plain list of every Bible we hold, by language. */
export default function BibleSelect({ value, onChange, label, className = "" }: { value: TranslationId | ""; onChange: (id: TranslationId) => void; label: string; className?: string }) {
  return (
    <select aria-label={label} className={`mem-bible ${className}`} value={value} onChange={(e) => onChange(e.target.value as TranslationId)}>
      {!value && <option value="">Choose a Bible</option>}
      {BIBLES.map(([language, ids]) => (
        <optgroup key={language} label={language}>{ids.map((id) => <option key={id} value={id}>{translations[id].nameEn}</option>)}</optgroup>
      ))}
    </select>
  );
}
