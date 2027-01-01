import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import dutch from "@/data/bibles/native-world/eb-nldow/index.json";
import zulu from "@/data/bibles/native-world/eb-zul/index.json";
import type { TextChapter } from "./world";

const indexes = new Map([dutch, zulu].map(index => [index.id, index]));
export function hasNativeEdition(id: string) { return indexes.has(id); }

export async function readNativeEdition(id: string, book?: string, chapter?: string) {
  const index = indexes.get(id);
  if (!index) return null;
  const i = book === undefined ? 0 : index.books.findIndex(b => b.id === book);
  if (i < 0) return null;
  const chosen = index.books[i];
  if (!/^[A-Z0-9]{3}$/.test(chosen.id)) throw Error("Invalid native book");
  const j = chapter === undefined ? 0 : chosen.chapters.findIndex(c => String(c) === chapter);
  if (j < 0) return null;
  // Fixed, manifest-validated file keys, never a user-controlled path or URL.
  const bytes = await readFile(join(process.cwd(), "data", "bibles", "native-world", index.id, chosen.id + ".json.gz"));
  if (bytes.byteLength > 4 * 1024 * 1024) throw Error("Native book too large");
  const raw = gunzipSync(bytes, { maxOutputLength: 8 * 1024 * 1024 });
  if (createHash("sha256").update(raw).digest("hex") !== chosen.sha256) throw Error("Native book changed");
  const file = JSON.parse(raw.toString("utf8")) as {id: string; name: string; chapters: TextChapter[]};
  const text = file.chapters[j];
  if (file.id !== chosen.id || file.name !== chosen.name || text?.number !== chosen.chapters[j] ||
      !text.content.some(b => b.type === "verse" && b.content.some(r => typeof r === "string" && r.trim()))) {
    throw Error("Missing or wrong native chapter");
  }
  const books = index.books.map(({ id, name, chapters }) => ({ id, name, chapters }));
  return { books, i, j, text };
}

// Source and credits are display text, not alternate reading links.
export const nativeEditionCredits: Record<string, string> = {
  "eb-nldow": "OpenWoord (a paraphrase of the Statenvertaling), William Carey Missions and Didache. Public domain text. Human-reviewed, AI-assisted drafting, separate from OpenVertaling. Source: ebible.org/details.php?id=nldow and openvertaling.nl. Formatted for reading.",
  "eb-zul": "Contemporary Zulu Bible 2024 © City Bible Foundation. CC BY-ND 4.0. Source: ebible.org/details.php?id=zul. Formatted for reading without changing the source Scripture words or punctuation.",
};
