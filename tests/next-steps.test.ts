import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { carryPaths } from "@/data/carry";
import { chapterAfter, chosen, nextSteps, type Held } from "@/lib/next-steps";
import { chaptersAhead } from "@/components/today/useAhead";
import type { DiscipleStage, Profile } from "@/lib/profile";
import { readingPlans } from "@/data/readings";

const now = new Date(2027, 0, 6, 9, 0); // a Wednesday
const at = (days: number) => new Date(now.getTime() - days * 86_400_000).toISOString();
const held = (profile: Partial<Profile>, more: Partial<Held> = {}): Held => ({ profile: profile as Profile, progress: {}, lastRead: null, opened: [], newsSeen: "9999-12-31", now, ...more });
const ids = (h: Held) => nextSteps(h).map((s) => s.id);
const pageOf = (href: string) => href.replace(/[?#].*/, "");

describe("where to next", () => {
  it("asks a newcomer one thing, and never lists nothing for someone who has answered", () => {
    expect(ids(held({}))).toEqual(["start"]);
    for (const stage of ["seeker", "new", "growing", "leader", "pastor"] as DiscipleStage[]) {
      const steps = nextSteps(held({ stage }));
      expect(steps.length).toBeGreaterThan(3);
      for (const s of steps) {
        expect(existsSync(`app${pageOf(s.href)}/page.tsx`), s.href).toBe(true);
        expect(existsSync(`public/glass/${s.glass}.svg`), s.glass).toBe(true);
      }
    }
  });
  it("gives a reason that is a plain fact, without blame", () => {
    const steps = nextSteps(held({ stage: "growing", prayingFor: [{ id: "a", name: "Ama", addedAt: at(40), prayedAt: [at(16)] }] } as Partial<Profile>, { lastRead: { bookId: "john", chapter: 21, at: at(1) }, progress: { john: [1, 2] } }));
    expect(steps.find((s) => s.id === "people")?.why).toBe("You last prayed for them here 2 weeks ago.");
    expect(steps.find((s) => s.id === "chapter")).toMatchObject({ title: "Acts 1", href: "/bible/acts/1", why: "You read John 21 yesterday." });
    expect(steps.find((s) => s.id === "plan")?.why).toMatch(/^Day 3 of \d+ in /);
    for (const s of steps) expect(`${s.title} ${s.why}`).not.toMatch(/overdue|behind|missed|failed|haven’t prayed|streak/i);
  });
  it("puts a step away until its day, and lets the next one move up", () => {
    const steps = nextSteps(held({ stage: "pastor" }));
    const first = chosen(steps, {}, "2027-01-06")[0];
    expect(chosen(steps, { [first.id]: "2027-01-09" }, "2027-01-08")[0].id).not.toBe(first.id);
    expect(chosen(steps, { [first.id]: "2027-01-09" }, "2027-01-09")[0].id).toBe(first.id);
    expect(chosen(steps, {}, "2027-01-06").filter((s) => s.id.startsWith("stage:"))).toHaveLength(2);
  });
  it("leaves out what was opened lately, and ends with the Bible", () => {
    expect(ids(held({ stage: "seeker" }, { opened: ["/gospel"] }))).not.toContain("stage:/gospel");
    expect(chapterAfter({ bookId: "revelation", chapter: 22, at: at(0) })).toBeNull();
    expect(chapterAfter({ bookId: "nobook", chapter: 1, at: at(0) })).toBeNull();
  });
});

describe("what are you carrying", () => {
  it("has a passage, three verses, a prayer and a page to go on to, on every path", () => {
    const paths = carryPaths();
    expect(paths).toHaveLength(16);
    expect(new Set(paths.map((p) => p.id)).size).toBe(16);
    for (const p of paths) {
      expect(p.verses.length, p.id).toBeGreaterThanOrEqual(3);
      expect(p.prayer.text.length, p.id).toBeGreaterThan(20);
      expect(p.passage.to).toBeGreaterThanOrEqual(p.passage.from);
      expect(existsSync(`app${pageOf(p.next.href)}/page.tsx`), p.next.href).toBe(true);
      expect(existsSync(`public/glass/${p.glass}.svg`), p.glass).toBe(true);
    }
  });
  it("shows people to call on every path that can be too heavy to carry alone", () => {
    const heavy = carryPaths().filter((p) => p.heavy).map((p) => p.id);
    for (const id of ["afraid", "grieving", "lonely", "discouraged", "silent", "conflict"]) expect(heavy).toContain(id);
  });
});

describe("the week ahead", () => {
  it("is a small list with no chapter twice", () => {
    for (const plan of readingPlans) {
      const list = chaptersAhead(now, plan.days.slice(0, 7).map((d) => d.reference));
      expect(new Set(list.map((c) => `${c.book}/${c.chapter}`)).size).toBe(list.length);
      expect(list.length).toBeGreaterThan(6);
      expect(list.length).toBeLessThanOrEqual(42);
    }
  });
});
