import { SHARE_SIZE, sharePicture } from "@/lib/card/share";

export const runtime = "nodejs";
export const alt = "Today: the Word, a prayer and a nation.";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return sharePicture({
    glass: "today",
    title: "Three windows for today",
    line: "The Word, a prayer and a nation. Light them, and go in peace.",
  });
}
