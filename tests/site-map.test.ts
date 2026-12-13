import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  ABOUT_LINKS,
  SECTIONS,
  TAB_BAR,
  activeSection,
  allPages,
  findItem,
  locate,
  paletteItems,
  siblings,
} from "@/lib/site-map";

const APP = path.resolve(__dirname, "../app");

/** Does a real page exist for this href? (Static routes only — the map lists no dynamic ones.) */
function routeExists(href: string): boolean {
  const clean = href.split("#")[0].split("?")[0];
  const dir = clean === "/" ? APP : path.join(APP, clean);
  return existsSync(path.join(dir, "page.tsx"));
}

describe("the site map", () => {
  it("has the seven sections, in order", () => {
    expect(SECTIONS.map((s) => s.id)).toEqual([
      "today",
      "bible",
      "pray",
      "grow",
      "library",
      "together",
      "me",
    ]);
  });

  it("points every link at a page that exists", () => {
    const hrefs = [
      ...SECTIONS.map((s) => s.href),
      ...SECTIONS.flatMap((s) => s.groups.flatMap((g) => g.items.map((i) => i.href))),
      ...ABOUT_LINKS.map((i) => i.href),
      ...TAB_BAR.map((t) => t.href),
    ];
    const dead = [...new Set(hrefs)].filter((h) => !routeExists(h));
    expect(dead).toEqual([]);
  });

  it("lists no page that only redirects somewhere else", () => {
    const redirecting = allPages()
      .map((p) => p.item.href.split("#")[0].split("?")[0])
      .filter((href) => {
        const file = path.join(href === "/" ? APP : path.join(APP, href), "page.tsx");
        return existsSync(file) && /\bredirect\(/.test(readFileSync(file, "utf8"));
      });
    expect(redirecting).toEqual([]);
  });

  it("lists each page once as its primary home", () => {
    const hrefs = allPages().map((p) => p.item.href);
    const dupes = hrefs.filter((h, i) => hrefs.indexOf(h) !== i);
    expect(dupes).toEqual([]);
  });

  it("gives every section at least one group and every group at least one page", () => {
    for (const s of SECTIONS) {
      expect(s.groups.length, s.id).toBeGreaterThan(0);
      for (const g of s.groups) expect(g.items.length, `${s.id}/${g.id}`).toBeGreaterThan(0);
    }
  });

  it("gives every page a title and a description", () => {
    for (const { item } of allPages()) {
      expect(item.title.trim().length, item.href).toBeGreaterThan(0);
      expect(item.desc.trim().length, item.href).toBeGreaterThan(0);
    }
  });

  it("offers each page once in the command palette", () => {
    const hrefs = paletteItems().map((i) => i.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    expect(hrefs).toContain("/bible");
    expect(hrefs).toContain("/about");
  });
});

describe("locate", () => {
  it("knows nothing about the home page", () => {
    expect(locate("/")).toBeNull();
  });
  it("finds a listed page, ignoring query, hash and trailing slash", () => {
    expect(locate("/pray")?.section.id).toBe("pray");
    expect(locate("/pray/?x=1#top")?.item.href).toBe("/pray");
  });
  it("places dynamic and nested routes in their section", () => {
    expect(locate("/bible/john/3")?.section.id).toBe("bible");
    expect(locate("/verse/john/3/16")?.section.id).toBe("bible");
    expect(locate("/pray/nations/ke")?.section.id).toBe("pray");
    expect(locate("/course/begin")?.section.id).toBe("grow");
  });
  it("recognises the generated section hubs", () => {
    expect(locate("/grow")?.section.id).toBe("grow");
    expect(locate("/together")?.section.id).toBe("together");
  });
  it("leaves pages outside the sections alone", () => {
    expect(locate("/privacy")).toBeNull();
    expect(locate("/no-such-page")).toBeNull();
  });
});

describe("activeSection", () => {
  it("lights the personal section for personal pages", () => {
    expect(activeSection("/saved")).toBe("me");
    expect(activeSection("/account")).toBe("me");
    expect(activeSection("/secret-place")).toBe("me");
  });
  it("follows a page to its section", () => {
    expect(activeSection("/bible/psalms/23")).toBe("bible");
    expect(activeSection("/")).toBeNull();
  });
});

describe("siblings", () => {
  it("never suggests the page you are on, and never repeats itself", () => {
    for (const { item } of allPages()) {
      const sibs = siblings(item.href, 6);
      const hrefs = sibs.map((s) => s.href);
      expect(hrefs, item.href).not.toContain(item.href);
      expect(new Set(hrefs).size, item.href).toBe(hrefs.length);
      expect(hrefs.length).toBeLessThanOrEqual(6);
    }
  });
});

describe("findItem", () => {
  it("resolves section pages and about pages", () => {
    expect(findItem("/bible")?.title).toBeTruthy();
    expect(findItem("/about")?.title).toBeTruthy();
    expect(findItem("/nowhere")).toBeNull();
  });
});

describe("the mobile tab bar", () => {
  it("has exactly five destinations", () => {
    expect(TAB_BAR).toHaveLength(5);
  });
});
