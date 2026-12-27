"use client";

import type { LeftBible } from "@/components/leave/store";
import { esc, fileName, giveFile, pictureOf, toDataUrl } from "@/lib/keepsake";
import type { Voice } from "@/lib/voice-box";

/* ──────────────────────────────────────────────────────────────────
   The Bible I leave you, made into one locked file.

   Everything inside (the whole Bible, the letter, the notes and the voices)
   is squeezed and then locked with AES-256 under a key made from the words
   the writer chose. Only the names on the cover, the day, the picture and
   the hint can be seen without them. All of it happens in this browser: the
   words are never sent, and nobody can open the file without them, not even
   the people who made this page.
────────────────────────────────────────────────────────────────── */

export const TURNS = 600_000;
export type Locked = { salt: string; iv: string; turns: number; data: string };
export type Cover = { to: string; from: string; day: string; hint: string; picture: string; box: Locked };

function base64(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

export async function lock(value: unknown, words: string, turns = TURNS): Promise<Locked> {
  const squeezed = await new Response(new Blob([JSON.stringify(value)]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const from = await crypto.subtle.importKey("raw", new TextEncoder().encode(words.normalize("NFKC").trim()), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: turns, hash: "SHA-256" }, from, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, squeezed));
  return { salt: base64(salt), iv: base64(iv), turns, data: base64(data) };
}

/** JSON inside a page must not be able to end the script that holds it. */
const safe = (x: unknown) => JSON.stringify(x).replace(/</g, "\\u003c").replace(/\u2028|\u2029/g, "");

export function pageOf(cover: Cover, viewer: string, style: string, site: string): string {
  const title = cover.to ? `A Bible for ${cover.to}` : "A Bible, left for you";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)}</title><style>body{margin:0;background:#1c1714;color:#fff;font:18px/1.5 system-ui,sans-serif}${style}</style></head><body><div id="left-bible-room"><p style="padding:2rem 1.25rem;max-width:36rem">${esc(title)}. If you go on seeing this line, open the file in a browser such as Safari or Chrome, or bring it to ${esc(site)}/leave/open</p></div><script id="left-bible" type="application/json">${safe(cover)}</script><script>${viewer.replace(/<\/script/gi, "<\\/script")}</script></body></html>`;
}
/** The locked part of a file somebody was given. */
export function coverIn(html: string): Cover | null {
  const m = /<script id="left-bible" type="application\/json">([\s\S]*?)<\/script>/.exec(html);
  try {
    const c = m ? (JSON.parse(m[1]) as Cover) : null;
    return c && typeof c.box?.data === "string" && typeof c.box.salt === "string" && typeof c.box.iv === "string" && Number(c.box.turns) > 0 ? c : null;
  } catch {
    return null;
  }
}

/** The two typefaces go inside the file, so it looks the same with no internet. */
async function withFaces(style: string): Promise<string> {
  let out = style;
  for (const path of new Set(style.match(/\/leave\/[a-z]+\.woff2/g) ?? [])) {
    const r = await fetch(path);
    out = out.replaceAll(path, r.ok ? await toDataUrl(new Blob([await r.arrayBuffer()], { type: "font/woff2" })) : "data:,");
  }
  return out;
}

const text = async (path: string) => {
  const r = await fetch(path);
  if (!r.ok) throw new Error(path);
  return r.text();
};

export async function makeLeftBible(b: LeftBible, words: string, voices: Record<string, Voice>, step: (s: string) => void): Promise<{ blob: Blob; name: string; title: string }> {
  step("Copying out all 66 books");
  const [whole, viewer, style, picture] = await Promise.all([fetch(`/api/bible/whole/${b.bible}`), text("/leave/viewer.js"), text("/leave/viewer.css").then(withFaces), pictureOf(b.glass)]);
  if (!whole.ok) throw new Error("The Bible could not be read.");
  const bible = (await whole.json()) as { books: unknown; lang: string; dir: string; attribution: string; name: string };
  step("Putting your notes in the margins");
  const sound = async (id: string) => (voices[`leave:${b.id}:${id}`] ? toDataUrl(voices[`leave:${b.id}:${id}`].blob) : undefined);
  const notes = await Promise.all(b.notes.map(async (n) => ({ b: n.b, c: n.c, v: n.v, k: n.k, t: n.t, s: await sound(n.id) })));
  const inside = { books: bible.books, lang: bible.lang, dir: bible.dir, attribution: bible.attribution, letter: b.letter, sign: b.sign, voice: await sound("letter"), notes };
  step("Locking it");
  const box = await lock(inside, words);
  const cover: Cover = { to: b.to.trim(), from: b.from.trim(), day: new Intl.DateTimeFormat(undefined, { dateStyle: "long" }).format(new Date()), hint: b.hint.trim(), picture, box };
  const title = cover.to ? `A Bible for ${cover.to}` : "A Bible I leave you";
  return { blob: new Blob([pageOf(cover, viewer, style, window.location.origin)], { type: "text/html" }), name: `${fileName(title)}.html`, title };
}
export { giveFile };
