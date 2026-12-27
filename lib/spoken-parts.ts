/** The words somebody says aloud in a line, told apart from the telling by the quotation marks the Bible itself prints. */
export type Part = { t: string; said: boolean };

/**
 * Walks verses in order. A speech that runs over several verses stays open
 * until its closing mark; a paragraph inside it opens again without closing.
 */
export function spokenParts(verses: { v: number; t: string }[]): Map<number, Part[]> {
  const out = new Map<number, Part[]>();
  let open = false;
  for (const { v, t } of verses) {
    const parts: Part[] = [];
    let from = 0;
    const cut = (to: number, said: boolean) => {
      if (to > from) parts.push({ t: t.slice(from, to), said });
      from = to;
    };
    for (let i = 0; i < t.length; i++) {
      if (t[i] === "“") { if (!open) cut(i, false); open = true; }
      else if (t[i] === "”") { cut(i + 1, true); open = false; }
    }
    cut(t.length, open);
    out.set(v, parts);
  }
  return out;
}
