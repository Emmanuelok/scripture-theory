import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import latin from "@/data/bibles/native-world/eb-latbse/index.json";
import dutch from "@/data/bibles/native-world/eb-nldow/index.json";
import zulu from "@/data/bibles/native-world/eb-zul/index.json";
import nepali from "@/data/bibles/native-world/ao-npi_ulb/index.json";
import type { TextChapter } from "./world";

const indexes = new Map([latin, dutch, zulu, nepali].map(index => [index.id, index]));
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
  "eb-latbse": "Sebastian Schmidt’s 1708 Latin translation is public domain. Editorial normalization, versification alignment and formatting © 2026 Oratio Press LLC, CC BY 4.0. Source: ebible.org/details.php?id=latbse. Formatted for reading; source Scripture words and punctuation retained.",
  "eb-nldow": "OpenWoord (a paraphrase of the Statenvertaling), William Carey Missions and Didache. Public domain text. Human-reviewed, AI-assisted drafting, separate from OpenVertaling. Source: ebible.org/details.php?id=nldow and openvertaling.nl. Formatted for reading.",
  "eb-zul": "Contemporary Zulu Bible 2024 © City Bible Foundation. CC BY-ND 4.0. Source: ebible.org/details.php?id=zul. Formatted for reading without changing the source Scripture words or punctuation.",
  "ao-npi_ulb": "Nepali Unlocked Literal Bible © 2019 Door43 World Missions Community. CC BY-SA 4.0. Source: ebible.org/details.php?id=npiulb. Formatted for reading; source Scripture words and punctuation retained. Contributor: Aliya Shrestha, Ananda Khadka, Deepak Raj Giri, Devendra Bhattarai, Dinesh Rai, Diwash Tamang, Hari Prasad Regmi, Hum Lamtari, Krishna B Bahora, Kumar Bardewa, Mohan Rai, Nabin Darmali, Prem Krishna Maharjan, Ramesh Basnet, Salome Bhatta, Samuel Mabohang, Shailendra Subba, Sharan Kumar Rai, Simon Magarati, Titak Basnet, Utter Kumar Rai, Yogendra Thapa, Amos Gajmer, Hari Prasad Regmi, Lok Bahadur Sunuwar, Mrs. Sareeta Giri, Pastor Ait Bahadur Tumbahangphe, Jesus Family Church, Pastor Bishnu Basnet, Anugraha Jyoti Church, Pastor Philip Subedi, Rev. Rajendra Malla, Rev. Shiva Hari Bhattarai, National Churches Fellowship of Nepal, Rev. Sunder Bahadur Thapa.",
};
