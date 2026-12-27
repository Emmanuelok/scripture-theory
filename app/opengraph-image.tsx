import { SHARE_SIZE, sharePicture } from "@/lib/card/share";
import quotations from "@/data/quotes/app.json";
import { nested, quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const runtime = "nodejs";
export const alt = "ScriptureID. Meet Jesus in the Word and live for His Kingdom.";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return sharePicture({
    glass: "glory",
    title: "Meet Jesus in the Word",
    quote: { words: nested(bible("Hebrews 13:8")), ref: "Hebrews 13:8" },
  });
}
