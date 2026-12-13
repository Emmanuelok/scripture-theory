import type { ReactNode } from "react";

/** The words of a query that are worth matching on. */
export function queryTerms(query: string): string[] {
  return query
    .toLowerCase()
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

/** True when every term of the query appears somewhere in the haystack. */
export function matchesQuery(haystack: string, query: string): boolean {
  const terms = queryTerms(query);
  if (terms.length === 0) return true;
  const hay = haystack.toLowerCase();
  return terms.every((t) => hay.includes(t));
}

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Wraps each occurrence of the query's terms in a <mark>. Plain text in,
 * so there is never markup to escape.
 */
export function Highlight({ text, query }: { text: string; query: string }): ReactNode {
  const terms = queryTerms(query);
  if (terms.length === 0 || !text) return text;
  const re = new RegExp(`(${terms.map(escapeRegExp).join("|")})`, "gi");
  const parts = text.split(re);
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <mark key={i} className="rounded-[0.3em] bg-flame-100 px-[0.12em] text-inherit">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}
