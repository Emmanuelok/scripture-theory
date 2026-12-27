import { SHARE_SIZE, sharePicture } from "@/lib/card/share";

export const runtime = "nodejs";
export const alt = "Learn to pray: the Lord's Prayer line by line, and one country each day.";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return sharePicture({
    glass: "pray",
    title: "Learn to pray",
    line: "The Lord’s Prayer line by line, and a different nation each day.",
  });
}
