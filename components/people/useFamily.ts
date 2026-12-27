"use client";

import { useEffect, useState } from "react";
import type { Kin } from "@/lib/kinship";

let asked: Promise<Kin[]> | null = null;
/** Everyone, fetched once however many parts of the page ask. */
export function useFamily(): { all: Kin[] | null; failed: boolean } {
  const [all, setAll] = useState<Kin[] | null>(null), [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    asked ??= fetch("/api/bible/family").then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<Kin[]>; });
    asked.then((l) => live && setAll(l)).catch(() => { asked = null; if (live) setFailed(true); });
    return () => { live = false; };
  }, []);
  return { all, failed };
}
