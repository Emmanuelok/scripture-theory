import { afterEach, describe, it, expect, vi } from "vitest";
import { chapterTextUrl, chapterUrl, extractAssets, isKept, keepBook, loadKept, offlineSupported, removeBook } from "@/lib/offline-books";

describe("offline books", () => {
  it("builds the reader URL the service worker will be asked for", () => {
    expect(chapterUrl("john", 3)).toBe("/bible/john/3");
  });

  it("collects each script, stylesheet and font a chapter page needs, once", () => {
    const html = `
      <link rel="stylesheet" href="/_next/static/chunks/app_globals_0a1b.css" data-precedence="next"/>
      <link rel="preload" href="/_next/static/media/1bffadaabf893a1e-s.p.3fktc8x8zr9e8.woff2" as="font"/>
      <script src="/_next/static/chunks/[turbopack]_runtime_91.js" async=""></script>
      <script src="/_next/static/chunks/app_bible_%5Bbook%5D_page_7c.js" async=""></script>
      <script>self.__next_f.push([1,"static/chunks/app_bible_%5Bbook%5D_page_7c.js"])</script>
      <script src="/_next/static/chunks/app_bible_%5Bbook%5D_page_7c.js" async=""></script>
      <img src="/_next/image?url=%2Fa.png&w=64&q=75"/>
      <a href="/bible/john/4">Next</a>`;
    expect(extractAssets(html).sort()).toEqual([
      "/_next/static/chunks/[turbopack]_runtime_91.js",
      "/_next/static/chunks/app_bible_%5Bbook%5D_page_7c.js",
      "/_next/static/chunks/app_globals_0a1b.css",
      "/_next/static/media/1bffadaabf893a1e-s.p.3fktc8x8zr9e8.woff2",
    ]);
  });

  it("finds nothing in a page with no build assets", () => {
    expect(extractAssets("<p>Jesus wept.</p>")).toEqual([]);
  });

  it("is inert on the server", () => {
    expect(offlineSupported()).toBe(false);
    expect(loadKept()).toEqual([]);
    expect(isKept("john")).toBe(false);
  });
});

describe("a book kept in the reader's own Bible too", () => {
  afterEach(() => vi.unstubAllGlobals());
  function device(answer: (path: string) => Response) {
    const store = new Map<string, unknown>(), list = new Map<string, string>();
    const cache = { put: async (k: string, v: unknown) => void store.set(k, v), delete: async (k: string) => store.delete(k), match: async (k: string) => store.get(k) };
    const caches = { open: async () => cache, delete: async () => (store.clear(), true) };
    vi.stubGlobal("caches", caches);
    vi.stubGlobal("window", {
      caches, dispatchEvent: () => true,
      localStorage: { getItem: (k: string) => list.get(k) ?? null, setItem: (k: string, v: string) => void list.set(k, v) },
    });
    vi.stubGlobal("fetch", async (path: string) => answer(path));
    return store;
  }
  const ruth = { id: "ruth", name: "Ruth", chapters: 4 };
  const ok = (keep: "0" | "1") => new Response("<p>…</p>", { headers: { "X-May-Keep": keep } });

  it("keeps both, writes down which, and takes both away again", async () => {
    const store = device(() => ok("1"));
    expect(await keepBook(ruth, undefined, undefined, ["NENO"])).toEqual({ ok: true, saved: 4, total: 4 });
    expect(store.has(chapterUrl("ruth", 4))).toBe(true);
    expect(store.has(chapterTextUrl("NENO", "ruth", 4))).toBe(true);
    expect(loadKept()[0].bibles).toEqual(["BSB", "NENO"]);
    await removeBook(ruth);
    expect(store.size).toBe(0);
    expect(isKept("ruth")).toBe(false);
  });
  it("neither keeps nor claims a Bible that may not be copied", async () => {
    const store = device((path) => ok(path.startsWith("/api/bible/ESV") ? "0" : "1"));
    expect((await keepBook(ruth, undefined, undefined, ["ESV"])).ok).toBe(true);
    expect(store.has(chapterTextUrl("ESV", "ruth", 1))).toBe(false);
    expect(loadKept()[0].bibles).toEqual(["BSB"]);
  });
  it("does not call a book kept when a chapter of it is missing", async () => {
    device((path) => (path === chapterTextUrl("NENO", "ruth", 3) ? new Response("", { status: 503 }) : ok("1")));
    expect(await keepBook(ruth, undefined, undefined, ["NENO"])).toEqual({ ok: false, saved: 3, total: 4 });
    expect(isKept("ruth")).toBe(false);
  });
});
