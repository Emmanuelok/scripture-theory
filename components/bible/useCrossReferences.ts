"use client";

import { useEffect, useMemo, useState } from "react";
import { crossRefsFor } from "@/data/bible/cross-refs";
import type { TranslationId } from "@/data/bible/translations";
import { crossReferencesOf } from "@/lib/bible-study";
import { referenceHref } from "@/lib/reference";
import type { DockLink } from "@/components/bible/VerseDock";

const SHOWN = 16;

/**
 * The cross-references of the chosen verse. The few picked by hand are here at
 * once, online or not; the rest of the open set follows from the server, each
 * with the words of its first verse to read before opening it.
 */
export function useCrossReferences(bookId: string, chapter: number, verse: number | null, version: TranslationId): DockLink[] {
  const [more, setMore] = useState<{ key: string; links: DockLink[] } | null>(null);
  const key = verse === null ? "" : `${bookId}/${chapter}/${verse}/${version}`;

  useEffect(() => {
    if (verse === null) return;
    const gone = new AbortController();
    void crossReferencesOf(bookId, chapter, verse, { limit: SHOWN, version }, gone.signal).then((r) => {
      if (!r || gone.signal.aborted) return;
      setMore({ key, links: r.refs.map((x) => ({ label: x.reference, href: x.href, title: x.text })) });
    });
    return () => gone.abort();
  }, [bookId, chapter, verse, version, key]);

  return useMemo(() => {
    if (verse === null) return [];
    if (more?.key === key && more.links.length) return more.links;
    return crossRefsFor(bookId, chapter, verse).map((r) => ({ label: r, href: referenceHref(r) ?? "" }));
  }, [bookId, chapter, verse, key, more]);
}
