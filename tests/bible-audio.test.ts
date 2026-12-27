import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/bible/audio/[translation]/[book]/[chapter]/route";
import { canon } from "@/data/bible/canon";
import data from "@/data/bible/recordings.json";
import manifest from "@/data/bible/audio-manifest.json";
import { chapterRecording } from "@/lib/tts/bible-audio";
import { humanReadings, playableReading } from "@/lib/tts/recordings";

afterEach(() => vi.unstubAllEnvs());
const ask = async (translation: string, book: string, chapter: string) => {
  const res = await GET(new Request("https://x.test/"), { params: Promise.resolve({ translation, book, chapter }) });
  return { status: res.status, json: await res.json() };
};

describe("people who read the Bible aloud", () => {
  it("names a chapter's file the way the publisher's own index does", () => {
    // these names were read in the index at openbible.com/audio/souer
    for (const [book, ch, want] of [
      ["genesis", 1, "BSB_01_Gen_001.mp3"], ["1samuel", 1, "BSB_09_1Sa_001.mp3"],
      ["2chronicles", 36, "BSB_14_2Ch_036.mp3"], ["job", 22, "BSB_18_Job_022.mp3"],
    ] as const) {
      const souer = humanReadings("BSB", book, ch).find((r) => r.id === "bsb-souer")!;
      expect(souer.file).toBe(`https://openbible.com/audio/souer/${want}`);
      expect(souer.seen).toBe(true);
    }
  });
  it("does not claim to have seen the names it worked out", () => {
    const [souer] = humanReadings("BSB", "john", 3);
    expect(souer).toMatchObject({ reader: "Bob Souer", file: "https://openbible.com/audio/souer/BSB_43_Jhn_003.mp3", seen: false });
  });
  it("gives no file name it cannot stand behind", () => {
    expect(humanReadings("WEB", "john", 3)).toEqual([expect.objectContaining({ reader: "Winfred W. Henson", file: null, seen: false })]);
  });
  it("has one code for every book, and none for a chapter that is not there", () => {
    expect(data.codes.split(" ")).toHaveLength(canon.length);
    expect(new Set(data.codes.split(" ")).size).toBe(canon.length);
    expect(humanReadings("BSB", "john", 22)[0].file).toBeNull();
    expect(humanReadings("BSB", "hezekiah", 1)).toEqual([]);
    expect(humanReadings("KJV", "john", 3)).toEqual([]);
  });
  it("every reading says where it comes from and on what terms", () => {
    for (const r of data.recordings) {
      expect(r.kind).toBe("human");
      expect(r.page).toMatch(/^https:\/\/(bereanbible\.com|ebible\.org)\//);
      expect(r.licence.length).toBeGreaterThan(10);
    }
  });
});

describe("what the page may play", () => {
  it("calls every chapter we recorded a computer voice", () => {
    const held = Object.keys(manifest.chapters);
    expect(manifest.voice).toBe("af_heart");
    expect(held.length).toBe(239);
    for (const key of held) {
      const [t, book, ch] = key.split("/");
      expect(chapterRecording(t as "WEB", book, Number(ch))).toMatchObject({ kind: "computer", label: "Computer voice" });
    }
  });
  it("plays no person's reading from the publisher's own server", () => {
    vi.stubEnv("NEXT_PUBLIC_HUMAN_AUDIO_BASE_URL", "");
    expect(playableReading("BSB", "john", 3)).toBeNull();
    expect(chapterRecording("BSB", "john", 3)).toBeNull();
  });
  it("prefers a person's reading, by name, once we keep copies", () => {
    vi.stubEnv("NEXT_PUBLIC_HUMAN_AUDIO_BASE_URL", "https://audio.example/");
    expect(chapterRecording("BSB", "john", 3)).toEqual({ url: "https://audio.example/bsb-souer/BSB_43_Jhn_003.mp3", kind: "human", label: "Read by Bob Souer" });
    // no file names are known for the WEB's reader, so the computer voice stays and says so
    expect(chapterRecording("WEB", "john", 3)?.kind).toBe("computer");
  });
});

describe("GET /api/bible/audio", () => {
  it("tells people and computers apart", async () => {
    const { status, json } = await ask("web", "john", "3");
    expect(status).toBe(200);
    expect(json.play).toMatchObject({ kind: "computer", label: "Computer voice" });
    expect(json.people.map((r: { reader: string }) => r.reader)).toEqual(["Winfred W. Henson"]);
  });
  it("refuses what is not there", async () => {
    expect((await ask("XYZ", "john", "3")).status).toBe(400);
    expect((await ask("BSB", "hezekiah", "3")).status).toBe(404);
    expect((await ask("BSB", "john", "22")).status).toBe(400);
  });
});
