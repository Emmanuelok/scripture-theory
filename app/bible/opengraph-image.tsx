import { SHARE_SIZE, sharePicture } from "@/lib/card/share";
import { FACTS } from "@/lib/facts";

export const runtime = "nodejs";
export const alt = `The Bible in ${FACTS.bibles} translations and ${FACTS.bibleLanguages} languages on ScriptureID. Free, with no ads.`;
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return sharePicture({
    glass: "bible",
    title: "The whole Bible, open to everyone",
    line: `${FACTS.bibles} translations in ${FACTS.bibleLanguages} languages. Free, with no ads.`,
  });
}
