import { SHARE_SIZE, sharePicture } from "@/lib/card/share";

export const runtime = "nodejs";
export const alt = "The Gospel from 1 Corinthians 15: Christ died for our sins, was buried, and was raised on the third day.";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return sharePicture({
    glass: "calvary",
    title: "He is alive. He is Lord.",
    line: "The Gospel in one sitting, from 1 Corinthians 15.",
  });
}
