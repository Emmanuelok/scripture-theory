"use client";

import { translations, type BundledId } from "@/data/bible/translations";
import { parallel } from "@/lib/bible-study";
import { passageCode, passageName, TABLE_PASSAGES, verseName, type Passage } from "@/lib/table-passages";
import { bookWindow, glass } from "@/lib/windows";
import type { Voice } from "@/lib/voice-box";

/* ──────────────────────────────────────────────────────────────────
   A reading as one file: the words in both languages, the voice that read
   them, and the passage's window. An ordinary web page that opens with no
   internet and asks nothing of anybody.
────────────────────────────────────────────────────────────────── */

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((yes, no) => {
    const r = new FileReader();
    r.onload = () => yes(String(r.result));
    r.onerror = () => no(r.error);
    r.readAsDataURL(blob);
  });
}
/** A window's picture, to put inside a file. */
export async function pictureOf(name: string): Promise<string> {
  try {
    const r = await fetch(glass(name));
    return r.ok ? await toDataUrl(new Blob([await r.text()], { type: "image/svg+xml" })) : "";
  } catch {
    return "";
  }
}

/** Hand a file over: the phone's own share sheet where it takes files, a download everywhere else. */
export async function giveFile(blob: Blob, name: string, title: string): Promise<void> {
  const file = new File([blob], name, { type: blob.type });
  const phone = window.matchMedia("(pointer: coarse)").matches;
  if (phone && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title });
      return;
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
export const fileName = (s: string) => `${s.normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 80) || "reading"}`;

export async function saveReading({ passage, home, other, voices, who }: { passage: Passage; home: BundledId; other: BundledId; voices: Voice[]; who: string }): Promise<void> {
  const r = await parallel([home, other], passage.book, passage.chapter, { from: passage.from, to: passage.to });
  if (!r) throw new Error("The words could not be read.");
  const A = translations[home], B = translations[other], ia = r.versions.indexOf(home), ib = r.versions.indexOf(other);
  const say = (c: (typeof r.rows)[number]["cells"][number]) => (c && "t" in c ? c.t : "");
  const picture = await pictureOf(TABLE_PASSAGES.find((p) => p.book === passage.book && p.chapter === passage.chapter)?.glass ?? bookWindow(passage.book));
  const byId = new Map(voices.map((v) => [v.id, v]));
  const rows: string[] = [];
  for (const x of r.rows) {
    const v = byId.get(`tongues:${home}:${passageCode(passage)}:${x.v}`);
    rows.push(`<section><p class="a" lang="${A.iso}" dir="${A.dir}"><b>${x.v}</b> ${esc(say(x.cells[ia]))}</p><p class="b" lang="${B.iso}" dir="${B.dir}"><b>${x.v}</b> ${esc(say(x.cells[ib]))}</p>${v ? `<audio controls preload="metadata" src="${await toDataUrl(v.blob)}" aria-label="${esc(verseName(passage, x.v))}"></audio>` : ""}</section>`);
  }
  const title = `${who ? `${who} reads ` : ""}${passageName(passage)}`;
  const day = new Intl.DateTimeFormat(undefined, { dateStyle: "long" }).format(new Date(voices[0]?.at ?? Date.now()));
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>
*{box-sizing:border-box}body{margin:0;background:#1c1714;color:#fff;font:18px/1.5 system-ui,sans-serif}main{max-width:46rem;margin:0 auto;padding:2rem 1.1rem 3rem}img{width:10rem;display:block}h1{font:400 2.4rem/1.1 Georgia,serif;margin:1.2rem 0 .3rem}header p{margin:0;color:#e6ddd0}section{margin-top:1.4rem;border:4px solid #0d0b0a;background:#0d0b0a}section p{margin:0;padding:1rem 1.1rem;font:1.35rem/1.45 Georgia,"Noto Serif",serif}.a{background:#a82614}.b{background:#0a5864;margin-top:4px!important}b{font:600 .85rem system-ui;margin-inline-end:.3em}audio{display:block;width:100%;margin-top:4px}footer{margin-top:2rem;font-size:.95rem;color:#cfc6bb}</style></head><body><main><header>${picture ? `<img alt="" src="${picture}">` : ""}<h1>${esc(title)}</h1><p>${esc(A.language)} and ${esc(B.language)}. ${esc(day)}</p></header>${rows.join("")}<footer><p>${esc(A.name)}: ${esc(A.attribution)}</p><p>${esc(B.name)}: ${esc(B.attribution)}</p><p>Made with ScriptureID.</p></footer></main></body></html>`;
  await giveFile(new Blob([html], { type: "text/html" }), `${fileName(title)}.html`, title);
}
