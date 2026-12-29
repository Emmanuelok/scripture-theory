import { SHARE_SIZE, sharePicture } from "@/lib/card/share";
import { FACTS } from "@/lib/facts";

export const runtime = "nodejs";
export const alt = `${FACTS.editions} Scripture editions in ${FACTS.editionLanguages} languages on ScriptureID. Free, with no ads.`;
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return sharePicture({
    glass: "bible",
    title: "Read the Bible",
    line: `${FACTS.editions} editions in ${FACTS.editionLanguages} languages. Free, with no ads.`,
  });
}
