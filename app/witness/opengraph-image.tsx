import { SHARE_SIZE, sharePicture } from "@/lib/card/share";

export const runtime = "nodejs";
export const alt = "He is alive, and people around the world are telling their stories.";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return sharePicture({
    glass: "witness",
    title: "Tell what He has done",
    line: "Stories from believers, shared by their own choice.",
  });
}
