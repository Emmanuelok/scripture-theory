import { SHARE_SIZE, sharePicture } from "@/lib/card/share";

export const runtime = "nodejs";
export const alt = "Diagrams of the Bible and Christian teaching: the Trinity shield, the Gospel arc, the Church year and more.";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return sharePicture({
    glass: "figures",
    title: "Diagrams",
    line: "The Trinity shield, the Gospel arc, the Church year and more.",
  });
}
