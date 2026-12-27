import { SHARE_SIZE, sharePicture } from "@/lib/card/share";

export const runtime = "nodejs";
export const alt = "Jesus in every book of the Bible.";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return sharePicture({
    glass: "jesus",
    title: "Jesus in every book",
    line: "Jesus in every book, from Genesis to Revelation.",
  });
}
