import { DISPLAY, fit } from "@/lib/card/kit";
import { needsShaping, shape } from "@/lib/card/shaped";

const LATIN = /^[\u0000-\u024f\u1e00-\u1eff\u2000-\u206f]*$/;

/** A title or a name, set with its proper spacing, as large as its box allows. */
export async function headline(
  text: string,
  box: { width: number; height: number; most: number; color: string; align?: "left" | "center" },
) {
  if (LATIN.test(text) || needsShaping(text)) {
    try {
      const set = await shape(text, { ...box, scale: 1 }, box.color, box.align ?? "left", true);
      // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
      return <img src={set.src} width={set.width} height={set.height} />;
    } catch (e) {
      console.error("[card] headline fell back", (e as Error).message);
    }
  }
  return (
    <div style={{ display: "flex", fontFamily: DISPLAY, fontSize: fit(text, box.width, box.height, 1.1, box.most, 32), lineHeight: 1.1, color: box.color }}>
      {text}
    </div>
  );
}
