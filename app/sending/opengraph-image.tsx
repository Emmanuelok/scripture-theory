import { SHARE_SIZE, sharePicture } from "@/lib/card/share";

export const runtime = "nodejs";
export const alt = "Sent. The Great Commission is for every believer.";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return sharePicture({
    glass: "sending",
    title: "You are sent",
    line: "The Great Commission is for every believer. Pray for one, and go.",
  });
}
