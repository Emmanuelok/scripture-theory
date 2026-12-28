import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import EveryTongue from "@/components/bible/EveryTongue";
import { verseInEveryBible } from "@/lib/server/bible/chapter";

vi.mock("@/lib/server/bible/chapter", () => ({ verseInEveryBible: vi.fn() }));

describe("a verse across editions", () => {
  it("counts both Twi varieties under one language and prints edition dates once", async () => {
    vi.mocked(verseInEveryBible).mockResolvedValueOnce([
      { id: "BSB", t: "main" }, { id: "WEBBE", t: "second" }, { id: "TWIAS", t: "asante" },
      { id: "TWIAK", t: "akuapem" }, { id: "VIE1934", t: "vietnamese" },
      { id: "NHEB", t: "", gap: { kind: "absent" } },
    ]);
    const html = renderToStaticMarkup(await EveryTongue({ book: "john", chapter: 3, verse: 16 }));
    expect(html).toContain("5 Bibles in 3 languages");
    expect(html).toContain("Twi (Asante)");
    expect(html).toContain("Twi (Akuapem)");
    expect(html).not.toContain("New Heart English Bible");
    expect(html.match(/1934/g)).toHaveLength(1);
    expect(html.match(/British edition/gi)).toHaveLength(1);
  });
  it("shows joined verses at their printed location", async () => {
    vi.mocked(verseInEveryBible).mockResolvedValueOnce([
      { id: "BSB", t: "main" },
      { id: "RV1865", t: "joined", gap: { kind: "joined", with: 10 }, from: { chapter: 33, verse: 10 } },
    ]);
    const html = renderToStaticMarkup(await EveryTongue({ book: "2chronicles", chapter: 33, verse: 11 }));
    expect(html).toContain("Printed there at 33:10");
    expect(html).toContain("joined");
    expect(html).not.toContain("Show the other translations");
  });
});
