import path from "node:path";

/**
 * Words whose letters change shape, stack or carry marks.
 *
 * The picture drawer sets one letter after another. That is right for English,
 * and wrong for Arabic, Persian, Hindi, Bengali and Tamil, and for the marks
 * over Yoruba vowels: it would print broken Scripture. So these words are set
 * by a real text engine first, and placed on the card as one picture.
 */
const NEEDS_SHAPING = /[\u0300-\u036f\u0590-\u08ff\u0900-\u0dff\ufb50-\ufdff\ufe70-\ufeff]/;
export const needsShaping = (text: string) => NEEDS_SHAPING.test(text);
export const isRightToLeft = (text: string) => /[\u0590-\u08ff\ufb50-\ufdff\ufe70-\ufeff]/.test(text);

const FACES: [RegExp, string, string][] = [
  [/[\u0590-\u08ff\ufb50-\ufdff\ufe70-\ufeff]/, "Noto Naskh Arabic", "NotoNaskhArabic-Regular.ttf"],
  [/[\u0900-\u097f]/, "Noto Serif Devanagari", "NotoSerifDevanagari-Regular.ttf"],
  [/[\u0980-\u09ff]/, "Noto Serif Bengali", "NotoSerifBengali-Regular.ttf"],
  [/[\u0b80-\u0bff]/, "Noto Serif Tamil", "NotoSerifTamil-Regular.ttf"],
];
const GLOOCK = ["Gloock", "Gloock-Regular.ttf"] as const;
const GENTIUM = ["Gentium Book Plus", "GentiumBookPlus-Regular.ttf"] as const;

const safe = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export type ShapedText = { src: string; width: number; height: number };

/** Set the words as large as the box allows (never past `most`), then by `scale`. */
export async function shape(
  text: string,
  box: { width: number; height: number; most: number; scale: number },
  color: string,
  align: "left" | "center",
  headline = false,
): Promise<ShapedText> {
  const { default: sharp } = await import("sharp");
  const face = FACES.find(([script]) => script.test(text));
  const [family, file] = face ? [face[1], face[2]] : headline ? GLOOCK : GENTIUM;
  const tight = headline && !face ? ' line_height="0.82"' : "";
  const common = {
    text: `<span foreground="${color}"${tight}>${safe(text)}</span>`,
    // One point is one pixel at 72 dots to the inch.
    font: `${family} 40`,
    fontfile: path.join(process.cwd(), "assets", "fonts", file),
    rgba: true,
    wrap: "word" as const,
    align: align === "center" ? ("centre" as const) : isRightToLeft(text) ? ("right" as const) : ("left" as const),
  };
  const width = Math.round(box.width);
  const tried = await sharp({ text: { ...common, width, height: Math.round(box.height) } })
    .png()
    .toBuffer({ resolveWithObject: true });
  const largest = ((tried.info.textAutofitDpi ?? 72) / 72) * 40;
  const size = Math.min(largest, box.most) * box.scale;
  const { data, info } = await sharp({ text: { ...common, width, dpi: Math.max(24, Math.floor((size / 40) * 72)) } })
    .png()
    .toBuffer({ resolveWithObject: true });
  return { src: `data:image/png;base64,${data.toString("base64")}`, width: info.width, height: info.height };
}
