import { describe, expect, it } from "vitest";
import type { Profile } from "@/lib/profile";
import { cleanMarks, mergeCopies, noteChanges, type Copy } from "@/lib/sync-merge";

const T = Date.parse("2026-12-27T10:00:00.000Z");
const person = (id: string, name = id) => ({ id, name, addedAt: "1", prayedAt: [] as string[] });
const verse = (verseId: string, attempts: number) => ({ verseId, startedAt: "x", attempts, level: "reading" as const });

/** One device: a profile and its notes, changed at a given minute. */
function device(start: Profile = {}) {
  let p = start;
  let marks: Copy["marks"] = {};
  return {
    set(patch: Profile, minute: number) {
      const next = { ...p, ...patch };
      marks = noteChanges(p, next, marks, T + minute * 60_000);
      p = next;
      return this;
    },
    copy: (): Copy => ({ data: p, marks }),
  };
}
const both = (a: Copy, b: Copy) => {
  const one = mergeCopies(a, b);
  const two = mergeCopies(b, a);
  return [one, two];
};
const ids = (c: Copy) => (c.data.prayingFor ?? []).map((x) => x.id).sort();

describe("Bringing two devices together", () => {
  it("keeps a deletion, whichever side it happened on, and settles both the same way", () => {
    const start = { prayingFor: [person("a"), person("b")] };
    const phone = device(start).set({ prayingFor: [person("b")] }, 1);
    const laptop = device(start);
    for (const m of both(phone.copy(), laptop.copy())) expect(ids(m)).toEqual(["b"]);
  });

  it("brings a record back when it was put back or changed after the deletion", () => {
    const start = { memory: [verse("john-1-1", 1)] };
    const phone = device(start).set({ memory: [] }, 1);
    const laptop = device(start).set({ memory: [verse("john-1-1", 4)] }, 2);
    for (const m of both(phone.copy(), laptop.copy())) expect(m.data.memory).toEqual([verse("john-1-1", 4)]);
    const again = device(start).set({ memory: [] }, 1).set({ memory: [verse("john-1-1", 9)] }, 3);
    for (const m of both(again.copy(), device(start).copy())) expect(m.data.memory).toEqual([verse("john-1-1", 9)]);
  });

  it("lets the later change to a single value win, and a later clearing of it", () => {
    const phone = device({ name: "Old" }).set({ name: "First" }, 1);
    const laptop = device({ name: "Old" }).set({ name: "Second" }, 2);
    for (const m of both(phone.copy(), laptop.copy())) expect(m.data.name).toBe("Second");
    const cleared = device({ name: "Old" }).set({ name: undefined }, 3);
    for (const m of both(cleared.copy(), laptop.copy())) expect(m.data.name).toBeUndefined();
  });

  it("never loses a week of the course or a prayer that either device recorded", () => {
    const a = device({ course: { weeksComplete: [1, 2], quizScores: { 1: 80 } }, prayingFor: [{ ...person("a"), prayedAt: ["2026-01-01"] }] });
    const b = device({ course: { weeksComplete: [1, 3], quizScores: { 1: 60, 3: 90 } }, prayingFor: [{ ...person("a"), prayedAt: ["2026-01-02"] }] });
    for (const m of both(a.copy(), b.copy())) {
      expect(m.data.course).toMatchObject({ weeksComplete: [1, 2, 3], quizScores: { 1: 80, 3: 90 } });
      expect(m.data.prayingFor?.[0].prayedAt).toEqual(["2026-01-01", "2026-01-02"]);
    }
  });

  it("orders changes correctly even when one device's clock is behind", () => {
    const phone = device({ name: "Old" }).set({ name: "Phone" }, 60);
    // The laptop sees the phone's change, then edits with a clock an hour slow.
    const merged = mergeCopies(device({ name: "Old" }).copy(), phone.copy());
    const next = { ...merged.data, name: "Laptop" };
    const laptop: Copy = { data: next, marks: noteChanges(merged.data, next, merged.marks, T) };
    for (const m of both(phone.copy(), laptop)) expect(m.data.name).toBe("Laptop");
  });

  it("touches only the kinds it is given, and never the Secret Place", () => {
    const mine: Copy = { data: { name: "Me", secretPlace: { alias: "x" } }, marks: {} };
    const theirs = { data: { name: "Them", prayingFor: [person("a")], secretPlace: { alias: "stolen" } }, marks: {} } as unknown as Copy;
    const m = mergeCopies(mine, theirs, ["name"]);
    expect(m.data).toEqual({ name: "Me", secretPlace: { alias: "x" } });
    expect(noteChanges({}, { secretPlace: { alias: "x" } })).toEqual({});
  });

  it("keeps deletions for over a year, then forgets them", () => {
    const p = { prayingFor: [person("a")] };
    const marks = noteChanges(p, { prayingFor: [] }, {}, T);
    const day = 86_400_000;
    expect(noteChanges({}, {}, marks, T + 399 * day)).toEqual(marks);
    expect(noteChanges({}, {}, marks, T + 401 * day)).toEqual({});
  });

  it("ignores malformed marks from outside", () => {
    const ok = "+2026-12-27T10:00:00.000Z";
    expect(
      cleanMarks({ fasts: { a: ok, b: "yesterday", c: 4, ["x".repeat(301)]: ok }, secretPlace: { a: ok }, name: ok, memory: null }, ["fasts", "name", "memory", "secretPlace"])
    ).toEqual({ fasts: { a: ok } });
    expect(cleanMarks("nope", ["fasts"])).toEqual({});
  });
});
