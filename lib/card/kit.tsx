import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import type { CSSProperties, ReactElement, ReactNode } from "react";

/* ──────────────────────────────────────────────────────────────────
   THE CARD KIT

   Everything we draw as a picture (a verse to send, a certificate, the
   image a shared link shows) is made of the same few things as the site:
   a window, solid colour, lead between the panes, and the three faces.
   No gradients, no glow.
────────────────────────────────────────────────────────────────── */

export const LEAD = "#0d0b0a";
export const HALL = "#1c1714";
export const PAGE = "#fbf8f2";
export const GOLD = "#ffc53a";

/** Families, with the wide-script fallbacks that next/og fetches when a letter is missing. */
export const DISPLAY = "Gloock";
export const WORD = "Gentium";
export const SANS = "Figtree";

const root = process.cwd();
const kept = new Map<string, Promise<unknown>>();
function once<T>(key: string, make: () => Promise<T>): Promise<T> {
  if (!kept.has(key)) {
    const made = make();
    made.catch(() => kept.delete(key));
    kept.set(key, made);
  }
  return kept.get(key) as Promise<T>;
}

const font = (file: string) => once(file, async () => readFile(path.join(root, "assets", "fonts", file)));

async function fonts() {
  const [gloock, gentium, italic, figtree] = await Promise.all([
    font("Gloock-Regular.ttf"),
    font("GentiumBookPlus-Regular.ttf"),
    font("GentiumBookPlus-Italic.ttf"),
    font("Figtree-Medium.ttf"),
  ]);
  return [
    { name: WORD, data: gentium, weight: 400 as const, style: "normal" as const },
    { name: WORD, data: italic, weight: 400 as const, style: "italic" as const },
    { name: DISPLAY, data: gloock, weight: 400 as const, style: "normal" as const },
    { name: SANS, data: figtree, weight: 400 as const, style: "normal" as const },
  ];
}

/** Only a window we have drawn, by its plain name. */
export const isWindowName = (name: string) => /^[a-z0-9-]{1,40}$/.test(name);

/** A window as something an <img> can show here. */
export function windowPicture(name: string): Promise<string> {
  const file = isWindowName(name) ? name : "bible";
  return once(`glass:${file}`, async () => {
    const dir = path.join(root, "public", "glass");
    const svg = await readFile(path.join(dir, `${file}.svg`), "utf8").catch(() =>
      readFile(path.join(dir, "bible.svg"), "utf8"),
    );
    return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
  });
}

const MARK =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 72" width="96" height="144"><path fill="#0d0b0a" d="M0 24a24 24 0 0 1 48 0v48H0z"/><path fill="#2a48c4" d="M22.7 3.04V11.1A13 13 0 0 0 11.02 24.7H3V24A21 21 0 0 1 22.7 3.04z"/><path fill="#1c3aa8" d="M25.3 3.04V11.1A13 13 0 0 1 36.98 24.7H45V24A21 21 0 0 0 25.3 3.04z"/><circle cx="24" cy="24" r="10.4" fill="#ffc53a"/><path fill="#e23b22" d="M3 27.3h8.42A13 13 0 0 0 15.3 33.6V69H3z"/><path fill="#0f97a4" d="M45 27.3h-8.42A13 13 0 0 1 32.7 33.6V69H45z"/><path fill="#fff3cf" d="M17.9 35.5a13 13 0 0 0 12.2 0V69H17.9z"/></svg>';
const MARK_SRC = `data:image/svg+xml;base64,${Buffer.from(MARK).toString("base64")}`;

export function Mark({ size = 60, color = PAGE }: { size?: number; color?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.28 }}>
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      <img src={MARK_SRC} width={Math.round((size * 48) / 72)} height={size} />
      <div style={{ display: "flex", fontFamily: DISPLAY, fontSize: size * 0.62, color }}>ScriptureID</div>
    </div>
  );
}

/** An arched window, whole. */
export function ArchWindow({ src, width, style }: { src: string; width: number; style?: CSSProperties }) {
  const height = Math.round((width * 4) / 3);
  return (
    <div
      style={{
        display: "flex",
        flexShrink: 0,
        overflow: "hidden",
        width,
        height,
        borderTopLeftRadius: width / 2,
        borderTopRightRadius: width / 2,
        ...style,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      <img src={src} width={width} height={height} />
    </div>
  );
}

/** A cut of a window that fills a box, taken around its middle. */
export function PaneCut({
  src,
  width,
  height,
  style,
  children,
}: {
  src: string;
  width: number;
  height: number;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  const w = Math.max(width, Math.ceil((height * 3) / 4));
  const h = Math.ceil((w * 4) / 3);
  return (
    <div style={{ display: "flex", flexShrink: 0, position: "relative", overflow: "hidden", width, height, ...style }}>
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      <img
        src={src}
        width={w}
        height={h}
        style={{ position: "absolute", left: Math.round((width - w) / 2), top: Math.round((height - h) * 0.46) }}
      />
      {children}
    </div>
  );
}

/**
 * The largest type that lets these words fill a box. Counts wide letters
 * (Chinese, Korean, Amharic and others) as wide, and never lets one long word
 * run past the edge.
 */
export function fit(text: string, width: number, height: number, line = 1.32, most = 96, least = 22): number {
  const wide = (text.match(/[\u1100-\u11ff\u1200-\u139f\u2e80-\u9fff\uac00-\ud7ff\uff00-\uffef]/g) ?? []).length;
  const units = (text.length - wide) * 0.47 + wide * 1.0;
  const longest = Math.max(...text.split(/\s+/).map((w) => (/[\u2e80-\u9fff]/.test(w) ? 1 : w.length)), 1);
  const byArea = Math.sqrt((width * height) / (Math.max(units, 1) * line)) * 0.9;
  return Math.round(Math.max(least, Math.min(most, byArea, width / (longest * 0.56))));
}

export async function draw(
  picture: ReactElement,
  size: { width: number; height: number },
  headers?: Record<string, string>,
): Promise<ImageResponse> {
  return new ImageResponse(picture, { ...size, fonts: await fonts(), headers });
}
