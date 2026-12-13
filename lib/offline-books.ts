// Keep a book of the Bible on this device.
//
// A reader on an unreliable connection — or one who cannot safely be seen
// loading Scripture over the network — can ask for a whole book to be stored
// locally. Every chapter page of that book is written to a Cache Storage
// bucket the service worker (public/sw.js) falls back to when the network is
// gone, together with the scripts and styles those pages need to render.
//
// Nothing leaves the device and nothing is recorded server-side: this is a
// handful of ordinary page requests, saved. The list of kept books is held
// in localStorage. It is device-level (Cache Storage is shared by every
// profile on the device), so it is deliberately not slot-namespaced.

/** Must match KEPT_CACHE in public/sw.js. */
export const KEPT_CACHE = "st-kept-books";

const INDEX_KEY = "scripture-theory-kept-books";
export const KEPT_EVENT = "scripture-theory:kept-books";

export type KeptBook = {
  id: string;
  name: string;
  chapters: number;
  /** Epoch ms. */
  keptAt: number;
};

export type BookRef = { id: string; name: string; chapters: number };

export function offlineSupported(): boolean {
  return typeof window !== "undefined" && "caches" in window;
}

export function chapterUrl(bookId: string, chapter: number): string {
  return `/bible/${bookId}/${chapter}`;
}

/**
 * The build assets a chapter page needs to render and come alive offline.
 * Pure — exported for tests.
 */
export function extractAssets(html: string): string[] {
  const found = new Set<string>();
  const re = /\/_next\/static\/[A-Za-z0-9_\-./~%[\]()@!$&+,;=]+?\.(?:js|css|woff2)/g;
  for (const m of html.matchAll(re)) found.add(m[0]);
  return [...found];
}

function isKeptBook(x: unknown): x is KeptBook {
  if (!x || typeof x !== "object") return false;
  const b = x as Record<string, unknown>;
  return (
    typeof b.id === "string" &&
    typeof b.name === "string" &&
    typeof b.chapters === "number" &&
    typeof b.keptAt === "number"
  );
}

export function loadKept(): KeptBook[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(INDEX_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isKeptBook) : [];
  } catch {
    return [];
  }
}

function saveKept(list: KeptBook[]) {
  try {
    window.localStorage.setItem(INDEX_KEY, JSON.stringify(list));
  } catch {
    /* storage full or blocked — the cache itself is still there */
  }
  window.dispatchEvent(new Event(KEPT_EVENT));
}

export function isKept(bookId: string): boolean {
  return loadKept().some((b) => b.id === bookId);
}

/** Re-render on changes from this tab or another. Returns an unsubscribe. */
export function subscribeKept(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === INDEX_KEY) cb();
  };
  window.addEventListener(KEPT_EVENT, cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(KEPT_EVENT, cb);
    window.removeEventListener("storage", onStorage);
  };
}

export type KeepResult = { ok: boolean; saved: number; total: number };

/**
 * Store every chapter of a book. Resolves `ok: false` (never throws) if the
 * connection drops part-way; whatever was saved stays saved.
 */
export async function keepBook(
  book: BookRef,
  onProgress?: (done: number, total: number) => void,
  signal?: AbortSignal,
): Promise<KeepResult> {
  const total = book.chapters;
  if (!offlineSupported()) return { ok: false, saved: 0, total };

  let cache: Cache;
  try {
    cache = await caches.open(KEPT_CACHE);
  } catch {
    return { ok: false, saved: 0, total };
  }

  let saved = 0;
  let next = 1;
  let assetsDone = false;

  const one = async (chapter: number) => {
    const url = chapterUrl(book.id, chapter);
    const res = await fetch(url, { credentials: "same-origin", signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    // Every chapter of a book is rendered by the same route, so the first
    // page's assets are everyone's assets.
    if (!assetsDone) {
      assetsDone = true;
      const html = await res.clone().text();
      await Promise.allSettled(extractAssets(html).map((a) => cache.add(a)));
    }
    await cache.put(url, res);
  };

  const worker = async () => {
    while (next <= total) {
      if (signal?.aborted) return;
      const chapter = next++;
      try {
        await one(chapter);
        saved++;
      } catch {
        /* counted as missing below */
      }
      onProgress?.(saved, total);
    }
  };

  // Chapter one first and alone (it carries the assets), then four at a time.
  try {
    next = 2;
    await one(1);
    saved++;
  } catch {
    /* offline from the start */
  }
  onProgress?.(saved, total);
  if (saved > 0) await Promise.all([worker(), worker(), worker(), worker()]);

  const ok = saved === total && !signal?.aborted;
  if (ok) {
    const rest = loadKept().filter((b) => b.id !== book.id);
    saveKept([{ id: book.id, name: book.name, chapters: total, keptAt: Date.now() }, ...rest]);
  }
  return { ok, saved, total };
}

/** Remove a kept book's chapters. Shared scripts and styles stay for the others. */
export async function removeBook(book: Pick<BookRef, "id" | "chapters">): Promise<void> {
  if (offlineSupported()) {
    try {
      const cache = await caches.open(KEPT_CACHE);
      await Promise.all(
        Array.from({ length: book.chapters }, (_, i) => cache.delete(chapterUrl(book.id, i + 1))),
      );
    } catch {
      /* nothing to remove */
    }
  }
  const rest = loadKept().filter((b) => b.id !== book.id);
  saveKept(rest);
  // Last book gone: drop the bucket and its leftover assets entirely.
  if (rest.length === 0 && offlineSupported()) {
    try {
      await caches.delete(KEPT_CACHE);
    } catch {
      /* ignore */
    }
  }
}
