/** The six highlighter colours, shared by the reader and "My Bible". */
export type HighlightColor = "amber" | "yellow" | "rose" | "sky" | "emerald" | "violet";

export const HIGHLIGHT_COLORS: {
  id: HighlightColor;
  label: string;
  swatch: string;
  bg: string;
  bgDark: string;
}[] = [
  { id: "amber", label: "Amber", swatch: "bg-amber-400", bg: "bg-amber-100", bgDark: "dark:bg-amber-300/25" },
  { id: "yellow", label: "Yellow", swatch: "bg-yellow-300", bg: "bg-yellow-100", bgDark: "dark:bg-yellow-300/25" },
  { id: "rose", label: "Rose", swatch: "bg-rose-400", bg: "bg-rose-100", bgDark: "dark:bg-rose-300/25" },
  { id: "sky", label: "Sky", swatch: "bg-sky-400", bg: "bg-sky-100", bgDark: "dark:bg-sky-300/25" },
  { id: "emerald", label: "Emerald", swatch: "bg-emerald-400", bg: "bg-emerald-100", bgDark: "dark:bg-emerald-300/25" },
  { id: "violet", label: "Violet", swatch: "bg-violet-400", bg: "bg-violet-100", bgDark: "dark:bg-violet-300/25" },
];

export function highlightOf(color: string | undefined) {
  return HIGHLIGHT_COLORS.find((x) => x.id === color) ?? HIGHLIGHT_COLORS[0];
}

/** Background classes for a highlighted run of text, both themes. */
export function highlightBg(color: string | undefined): string {
  const c = highlightOf(color);
  return `${c.bg} ${c.bgDark}`;
}
