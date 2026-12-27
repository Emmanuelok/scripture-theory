import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as pictures from "@/lib/pictures";
import { nested } from "@/lib/quote";
import { bookWindow } from "@/lib/windows";
import { TOPICS } from "@/data/resources/topics";
import { kidsStories } from "@/data/kids-stories";
import { hymns } from "@/data/hymns";
import { apologetics } from "@/data/apologetics";

const there = (name: string) => existsSync(`public/glass/${name}.svg`);

describe("a picture for everything", () => {
  it("names only windows that have been drawn", () => {
    const tables = Object.values(pictures).filter((v) => v && typeof v === "object") as (Record<string, string> | string[])[];
    const names = tables.flatMap((t) => Object.values(t));
    expect(names.length).toBeGreaterThan(80);
    expect(names.filter((n) => !there(n))).toEqual([]);
    const words = readFileSync("lib/pictures.ts", "utf8").matchAll(/, \["([^\]]+)"\]\]/g);
    const listed = [...words].flatMap((m) => m[1].split('", "'));
    expect(listed.filter((n) => !there(n))).toEqual([]);
  });

  it("dresses every story, hymn and question by hand", () => {
    expect(kidsStories.filter((s) => !pictures.STORY_WINDOW[s.id]).map((s) => s.id)).toEqual([]);
    expect(hymns.filter((h) => !pictures.HYMN_WINDOW[h.id]).map((h) => h.id)).toEqual([]);
    expect(apologetics.filter((a) => !pictures.QUESTION_WINDOW[a.id]).map((a) => a.id)).toEqual([]);
  });

  it("never hangs the same window twice side by side", () => {
    const hung = pictures.hang(TOPICS.map((t) => ({ title: t.title, about: t.blurb })));
    expect(hung).toHaveLength(TOPICS.length);
    expect(hung.filter((n) => !there(n))).toEqual([]);
    hung.forEach((n, i) => i && expect(n, TOPICS[i].title).not.toBe(hung[i - 1]));
  });

  it("reads a reference and finds the book's own window", () => {
    expect(pictures.readReference("1 John 4:19")).toEqual(["1john", 4]);
    expect(pictures.readReference("Psalm 23")).toEqual(["psalms", 23]);
    expect(pictures.pictureFor({ title: "", reference: "Psalm 23:1" })).toBe("shepherd");
    expect(pictures.pictureFor({ title: "", reference: "Obadiah 1:4" })).toBe(bookWindow("obadiah"));
  });
});

describe("speech inside a quotation", () => {
  it("takes single marks, and drops a mark that lost its partner", () => {
    expect(nested("He said, “Follow Me.”")).toBe("He said, ‘Follow Me.’");
    expect(nested("do this in remembrance of Me.”")).toBe("do this in remembrance of Me.");
    expect(nested("“Come to Me")).toBe("Come to Me");
    expect(nested("the Lord’s day")).toBe("the Lord’s day");
  });
});
