import { SHARE_SIZE, sharePicture } from "@/lib/card/share";

export const runtime = "nodejs";
export const alt = "Jesus, the One the whole story is about.";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return sharePicture({
    glass: "jesus",
    title: "The One the whole story is about",
    line: "Jesus in every book, from Genesis to Revelation.",
  });
}
