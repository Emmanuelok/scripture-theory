// The collated editions and their scans are documented at
// https://emendatio.reverdin.eu/en/scarica/ and https://emendatio.reverdin.eu/en/metodo/.
// Save each https://emendatio.reverdin.eu/scarica/{key}.json unchanged in DIR.
// Each textHash covers [book, chapter, verse, text] records in ScriptureID order
// from the source JSON, including its two explicit empty address slots in Portuguese.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { BOOKS } from "./canon.mjs";

const editions = [
  {
    key: "de-allioli-1839", iso: "deu", language: "German", languageNative: "Deutsch",
    abbrev: "ALL1839", translator: "Joseph Franz Allioli", dates: "1839", version: "1.1.0",
    note: "Fourth edition, Landshut, 1839. Emendatio checked the transcription against the scanned Bavarian State Library volumes.",
    sourceHash: "0b902d13695bf542491b6bf4b310fe51b91fd2a825c6582cd3f620d6dc4e8cc0",
    textHash: "6128eb28c61bab0e61d23d78ed5c5cae8d04bab9277756f254a837e66fa44ed3",
    verses: 31434,
  },
  {
    key: "es-torres-amat-1884", iso: "spa", language: "Spanish", languageNative: "Español",
    abbrev: "TA1884", translator: "Félix Torres Amat", dates: "1883–1884", version: "1.0.0",
    note: "Barcelona edition, Montaner y Simón, 1883–1884. Books I–IV of Kings correspond to 1–2 Samuel and 1–2 Kings. Emendatio reports 19 transcription errors in a sample of 35,320 words.",
    sourceHash: "b4ec5390bdb35378ca79c343876f22b81022942ee98bcca56e59bd9e74d8f78a",
    textHash: "c7afaa9e4927c69a36bc415edd6ca7736c5317de941aa4b8cd1f1867bfd818a6",
    verses: 31434,
  },
  {
    key: "pl-wujek-1911", iso: "pol", language: "Polish", languageNative: "Polski",
    abbrev: "WUJ1911", translator: "Jakub Wujek", dates: "1911", version: "1.1.0",
    note: "A. A. Paryski edition, Toledo, Ohio, 1911. Emendatio checked the translation against the 1911 images using a 1923 text for comparison.",
    sourceHash: "451e96bf303d0d50a7db92602e6e6b9f974a209ecaa46be647dad17417c167bd",
    textHash: "2a75ab10786315b5fae5cc393fce7ff5221ebf09a204f8f05cc135dc6a1c0c14",
    verses: 31430,
  },
  {
    key: "pt-figueiredo-1791", iso: "por", language: "Portuguese", languageNative: "Português",
    abbrev: "FIG1791", translator: "António Pereira de Figueiredo", dates: "1791–1803", version: "1.0.0",
    note: "Lisbon edition, 1791–1803. As in the print, 1 Thessalonians 4:11–12 and 2 Thessalonians 2:10–11 are combined. Isaiah 45 has 26 verses. Emendatio records 24 undecidable readings across its full edition.",
    sourceHash: "8435da9ba243eca1251df73442fc308c8ef133be0c02f5e0de8bb2c42dbb94c8",
    textHash: "11f51efb9497ddf8232073121931a1112b1d21878f624ca86f33d560879450f8",
    verses: 31433,
  },
];

const digest = data => createHash("sha256").update(data).digest("hex");
const aliases = { EST: "ESG", DAN: "DAG" };
const extra = ["TOB", "JDT", "1MA", "2MA", "WIS", "SIR", "BAR"];
const labels = n => Array.from({length: n}, (_, i) => String(i + 1));
const chapterCount = b => ({ EST: 16, DAN: 14 })[b.code] ?? b.chapters;

export function emendatioEditions(dir, add) {
  for (const source of editions) {
    const { key, iso, language, languageNative, abbrev, translator, dates, version, note, sourceHash } = source;
    const raw = readFileSync(join(dir, key + ".json"));
    assert.equal(digest(raw), sourceHash, "Review the new source for " + key);
    const { meta, text } = JSON.parse(new TextDecoder("utf-8", {fatal: true}).decode(raw));
    assert.equal(meta.id, key);
    assert.equal(meta.translator, translator);
    assert.equal(meta.version, version);
    assert.equal(meta.language, key.slice(0, 2));
    assert.equal(meta.status, "collated");
    assert.equal(meta.licence, "CC0-1.0");
    assert.equal(meta.versification, "vulgate");
    assert.equal(meta.canon, "catholic-73");
    assert.deepEqual(Object.keys(text).sort(), [...BOOKS.map(b => aliases[b.code] ?? b.code), ...extra].sort());
    assert.deepEqual(meta.books.map(b => b.code).sort(), Object.keys(text).sort());
    const names = new Map(meta.books.map(b => [b.code, b]));
    const merged = iso === "por" ? new Set(["1TH.4.12", "2TH.2.11"]) : new Set();
    const books = BOOKS.map(b => {
      const code = aliases[b.code] ?? b.code;
      const entry = names.get(code);
      assert.equal(entry.chapters, chapterCount(b));
      assert.deepEqual(entry.chapter_numbers, labels(chapterCount(b)));
      assert.deepEqual(Object.keys(text[code]), entry.chapter_numbers);
      assert.ok(entry.name.trim());
      const chapters = entry.chapter_numbers.map(c => {
        const chapter = text[code][c];
        const verses = Object.entries(chapter);
        assert.ok(verses.length > 0);
        assert.deepEqual(Object.keys(chapter), labels(verses.length));
        const content = [];
        for (const [n, value] of verses) {
          const address = [b.code, c, n].join(".");
          if (merged.delete(address)) {
            assert.equal(value, "");
            assert.equal(content.at(-1).number, +n - 1);
            content.at(-1).through = +n;
            continue;
          }
          assert.equal(typeof value, "string");
          assert.ok(/\p{L}/u.test(value) && !/[<>\u0000-\u001f\uFFFD]/u.test(value), address);
          content.push({type: "verse", number: +n, content: [value]});
        }
        assert.ok(content.length);
        return {number: +c, content};
      });
      return {id: b.code, name: entry.name, chapters};
    });
    assert.equal(merged.size, 0);
    assert.equal(books.reduce((sum,b) => sum + b.chapters.length, 0), 1197);
    assert.ok(text.PSA["150"]["6"].length > 0);
    if (iso === "por") assert.equal(Object.keys(text.ISA["45"]).length, 26);
    const rows = [];
    let verses = 0;
    for (const b of books) for (const c of b.chapters) for (const v of c.content) {
      rows.push([b.id, String(c.number), String(v.number), v.content[0]]);
      if (v.through) rows.push([b.id, String(c.number), String(v.through), ""]);
      verses++;
    }
    assert.equal(verses, source.verses);
    assert.equal(digest(JSON.stringify(rows)), source.textHash);
    add({
      id: "pack-" + key, iso, language, languageNative, abbrev,
      name: meta.title + " · " + translator + " (" + dates + ")",
      nameEn: language + " Bible · " + translator + " · 66-book selection",
      publisher: translator + " · Emendatio", license: "CC0 1.0", origin: key + " v" + version,
    }, {
      source: "Emendatio", sourceHash, reference: "https://emendatio.reverdin.eu/en/bibles/" + key + "/",
      credit: "Historical translation by " + translator + ". " + note + " Emendatio used computer-assisted transcription and image checks, including language models. The public-domain text is presented from its CC0 transcription. ScriptureID includes 66 of the source’s 73 books without the editorial apparatus. Vulgate numbering is retained, including 16 chapters in Esther, 14 in Daniel and 150 Psalms. Psalm numbers may differ from other editions.",
    }, books);
  }
}
