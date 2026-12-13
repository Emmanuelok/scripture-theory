"use client";

import { Glyph } from "@/components/ui/Glyph";

/** The print button for workbooks. Screen only — it never prints itself. */
export default function WorkbookActions({ label = "Print or save as PDF" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => typeof window !== "undefined" && window.print()}
      className="no-print btn btn-primary"
    >
      <Glyph id="download" size={15} strokeWidth={1.8} /> {label}
    </button>
  );
}
