import { describe, it, expect } from "vitest";
import { chapterUrl, extractAssets, isKept, loadKept, offlineSupported } from "@/lib/offline-books";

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
