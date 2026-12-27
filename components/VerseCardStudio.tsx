"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ColourPicker, DesignPicker, WindowPicker } from "@/components/CardDesign";
import { CARD_SHAPES, CARD_SIZES, type CardColour, type CardShape, type CardSize, type CardTemplate } from "@/lib/card/options";

/* ──────────────────────────────────────────────────────────────────
   Make a picture of a verse.

   Every choice is a parameter of /api/verse-card, so what you see is the
   picture itself, and the same address always gives the same card. The
   words come from our own copy of the Bible; if you change them, the card
   says they are yours.
────────────────────────────────────────────────────────────────── */

export type VerseCardProps = {
  book: string;
  chapter: number;
  verse: number;
  translation: string;
  words: string;
  refLabel: string;
  windows: string[];
  /** Leaves out the parts that change the words, for the quick sheet in the reader. */
  quick?: boolean;
};

function useSettled<T>(value: T, ms = 300): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return v;
}

const RATIO: Record<CardShape, string> = { square: "aspect-square", story: "aspect-[9/16]", landscape: "aspect-video" };

export default function VerseCardStudio({ book, chapter, verse, translation, words, refLabel, windows, quick = false }: VerseCardProps) {
  const [template, setTemplate] = useState<CardTemplate>("minimal");
  const [colour, setColour] = useState<CardColour>("dark");
  const [shape, setShape] = useState<CardShape>("square");
  const [size, setSize] = useState<CardSize>("auto");
  const [left, setLeft] = useState(false);
  const [mark, setMark] = useState(true);
  const [glass, setGlass] = useState(windows[0]);
  const [text, setText] = useState(words);
  const [label, setLabel] = useState(refLabel);
  const [ready, setReady] = useState("");
  const [say, setSay] = useState("");
  const [busy, setBusy] = useState(false);

  const textSettled = useSettled(text);
  const labelSettled = useSettled(label);
  const ownWords = text.trim() !== words.trim();

  const url = useMemo(() => {
    const p = new URLSearchParams({ translation, template, palette: colour, aspect: shape, glass });
    if (left) p.set("align", "left");
    if (size !== "auto") p.set("size", size);
    if (!mark) p.set("mark", "0");
    if (textSettled.trim() && textSettled.trim() !== words.trim()) p.set("caption", textSettled);
    if (labelSettled.trim() && labelSettled !== refLabel) p.set("subtitle", labelSettled);
    return `/api/verse-card/${book}/${chapter}/${verse}?${p}`;
  }, [book, chapter, verse, translation, template, colour, shape, glass, left, size, mark, textSettled, labelSettled, words, refLabel]);

  const file = `${book}-${chapter}-${verse}-${shape}.png`;

  async function picture(): Promise<Blob> {
    const r = await fetch(url);
    if (!r.ok) throw new Error("no picture");
    return r.blob();
  }
  async function run(job: () => Promise<string>, failed: string) {
    setBusy(true);
    setSay("");
    try {
      setSay(await job());
    } catch (e) {
      if ((e as Error)?.name !== "AbortError") setSay(failed);
    } finally {
      setBusy(false);
    }
  }
  const save = () =>
    run(async () => {
      const href = URL.createObjectURL(await picture());
      const a = document.createElement("a");
      a.href = href;
      a.download = file;
      a.click();
      setTimeout(() => URL.revokeObjectURL(href), 4000);
      return "Saved to your device.";
    }, "The picture didn't come through. Try again.");
  const share = () =>
    run(async () => {
      const png = new File([await picture()], file, { type: "image/png" });
      if (navigator.canShare?.({ files: [png] })) {
        await navigator.share({ files: [png], title: label });
        return "";
      }
      await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
      return "Copied. Paste it where you want it.";
    }, "This browser can't share pictures. Save it instead.");

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_23rem]">
      <div className="lg:sticky lg:top-24">
        <div className={`mx-auto w-full ${shape === "story" ? "max-w-[20rem]" : shape === "square" ? "max-w-xl" : "max-w-3xl"}`}>
          <div className={`relative overflow-hidden border-[6px] border-[rgb(13_11_10)] bg-[rgb(28_23_20)] ${RATIO[shape]}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={url}
              src={url}
              alt={`${label}: ${text}`}
              // It may have arrived before this page woke up, and then "load" has already gone by.
              ref={(el) => {
                if (el?.complete && el.naturalWidth) setReady(url);
              }}
              onLoad={() => setReady(url)}
              className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-300 ${ready === url ? "opacity-100" : "opacity-0"}`}
            />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={share} disabled={busy} className="btn btn-primary">
            Share the picture
          </button>
          <button type="button" onClick={save} disabled={busy} className="btn btn-outline">
            Save it
          </button>
        </div>
        <p className="mt-2 min-h-[1.5rem] text-center text-[15px] text-ink-600" role="status">
          {say}
        </p>
      </div>

      <div className="card space-y-6 p-5 md:p-6">
        <DesignPicker glass={glass} colour={colour} value={template} onChange={setTemplate} />
        {template !== "quiet" && windows.length > 1 && (
          <Row label="Window">
            <WindowPicker windows={windows.slice(0, 8)} value={glass} onChange={setGlass} />
          </Row>
        )}
        <Row label="Colour">
          <ColourPicker value={colour} onChange={setColour} />
        </Row>
        <Row label="Shape">
          <div className="flex flex-wrap gap-2">
            {CARD_SHAPES.map((s) => (
              <button key={s.id} type="button" onClick={() => setShape(s.id)} aria-pressed={shape === s.id} className={`chip min-h-[44px] !px-4 ${shape === s.id ? "chip-active" : ""}`}>
                {s.label}, for {s.use}
              </button>
            ))}
          </div>
        </Row>
        {!quick && (
          <>
            <Row label="Lettering">
              <div className="flex flex-wrap gap-2">
                {CARD_SIZES.map((s) => (
                  <button key={s.id} type="button" onClick={() => setSize(s.id)} aria-pressed={size === s.id} className={`chip min-h-[44px] !px-4 ${size === s.id ? "chip-active" : ""}`}>
                    {s.label}
                  </button>
                ))}
                <button type="button" onClick={() => setLeft((v) => !v)} aria-pressed={left} className={`chip min-h-[44px] !px-4 ${left ? "chip-active" : ""}`}>
                  From the side
                </button>
                <button type="button" onClick={() => setMark((v) => !v)} aria-pressed={mark} className={`chip min-h-[44px] !px-4 ${mark ? "chip-active" : ""}`}>
                  ScriptureID mark
                </button>
              </div>
            </Row>
            <details className="group">
              <summary className="cursor-pointer list-none text-base font-medium text-flame-700 underline-offset-4 hover:underline">
                Say it in your own words
              </summary>
              <label className="mt-3 block text-[15px] text-ink-700">
                Your words
                <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} maxLength={800} className="input mt-1 w-full" />
              </label>
              <label className="mt-3 block text-[15px] text-ink-700">
                Under them
                <input type="text" value={label} onChange={(e) => setLabel(e.target.value)} maxLength={80} className="input mt-1 w-full" />
              </label>
              {ownWords && (
                <p className="mt-2 text-[15px] text-ink-700">
                  The card will say these are your words.{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setText(words);
                      setLabel(refLabel);
                    }}
                    className="link-underline text-flame-700"
                  >
                    Put the verse back
                  </button>
                </p>
              )}
            </details>
          </>
        )}
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-2 text-base font-medium text-ink-900">{label}</div>
      {children}
    </div>
  );
}
