import { SHARE_SIZE, sharePicture } from "@/lib/card/share";

export const runtime = "nodejs";
export const alt = "Share your faith.";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return sharePicture({
    glass: "sending",
    title: "Share your faith",
    line: "The Great Commission is for every believer. Pray for one, and go.",
  });
}
