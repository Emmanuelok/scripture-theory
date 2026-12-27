import { SHARE_SIZE, sharePicture } from "@/lib/card/share";

export const runtime = "nodejs";
export const alt = "Testimonies of Jesus from people around the world.";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return sharePicture({
    glass: "witness",
    title: "Testimonies of Jesus",
    line: "Stories from believers, shared by their own choice.",
  });
}
