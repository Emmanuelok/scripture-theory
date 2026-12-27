import data from "@/data/bible/recordings.json";
import { canon } from "@/data/bible/canon";

/* ──────────────────────────────────────────────────────────────────
   Who reads the Bible aloud.

   People have recorded whole Bibles and given them away. This file knows who
   they are and what each chapter's file is called where the publisher keeps
   it (data/bible/recordings.json). It plays nothing by itself:

     · humanReadings() gives the readings of a chapter, for a credit and a link
     · playableReading() gives one the page may play, once copies are served
       from our own storage: set NEXT_PUBLIC_HUMAN_AUDIO_BASE_URL to the place
       that holds the publisher's files under the reader's id
       (…/bsb-souer/BSB_43_Jhn_003.mp3)

   The recordings we made with a computer voice are in lib/tts/bible-audio.ts
   and are never called anything else.
────────────────────────────────────────────────────────────────── */

export type HumanReading = {
  id: string;
  bible: string;
  reader: string;
  licence: string;
  licenceUrl: string | null;
  publisher: string;
  /** The publisher's page about the recording. */
  page: string;
  /** This chapter's file where the publisher serves it, if we know what it is called. */
  file: string | null;
  /** True when that file name was read in the publisher's own index, not worked out from its rule. */
  seen: boolean;
};

const codes = data.codes.split(" ");
const order = new Map(canon.map((b, i) => [b.id, i]));

function fileName(rule: string | null, bookId: string, chapter: number): string | null {
  const at = order.get(bookId);
  const book = at === undefined ? undefined : canon[at];
  if (!rule || at === undefined || !book || !Number.isInteger(chapter) || chapter < 1 || chapter > book.chapters) return null;
  return rule
    .replace("{nn}", String(at + 1).padStart(2, "0"))
    .replace("{Abc}", codes[at])
    .replace("{ccc}", String(chapter).padStart(3, "0"));
}

/** Everyone who has recorded this Bible and given it away, with this chapter's file where we know it. */
export function humanReadings(bible: string, bookId: string, chapter: number): HumanReading[] {
  if (!order.has(bookId)) return [];
  return data.recordings
    .filter((r) => r.bible === bible && r.kind === "human")
    .map((r) => {
      const name = fileName(r.name, bookId, chapter);
      return {
        id: r.id, bible: r.bible, reader: r.reader, licence: r.licence, licenceUrl: r.licenceUrl,
        publisher: r.publisher, page: r.page,
        file: name && r.files ? r.files + name : null,
        seen: Boolean(name) && (order.get(bookId) ?? 99) < r.seen,
      };
    });
}

/** A person's reading this site serves itself, or null while no copies are kept. */
export function playableReading(
  bible: string,
  bookId: string,
  chapter: number,
  base = process.env.NEXT_PUBLIC_HUMAN_AUDIO_BASE_URL,
): { url: string; reader: string } | null {
  if (!base) return null;
  for (const r of data.recordings) {
    if (r.bible !== bible || r.kind !== "human") continue;
    const name = fileName(r.name, bookId, chapter);
    if (name) return { url: `${base.replace(/\/$/, "")}/${r.id}/${name}`, reader: r.reader };
  }
  return null;
}
