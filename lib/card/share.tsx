import { headline } from "@/lib/card/headline";
import { ArchWindow, GOLD, HALL, LEAD, Mark, PAGE, SANS, WORD, draw, windowPicture } from "@/lib/card/kit";

export const SHARE_SIZE = { width: 1200, height: 630 };

/** The picture a shared link shows: the page's own window, standing in the hall. */
export async function sharePicture({
  glass,
  title,
  line,
  quote,
}: {
  glass: string;
  title: string;
  line?: string;
  quote?: { words: string; ref: string };
}) {
  const src = await windowPicture(glass);
  return draw(
    <div style={{ width: 1200, height: 630, display: "flex", position: "relative", background: HALL, color: PAGE }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 92, background: LEAD, display: "flex" }} />
      <div
        style={{
          width: 754,
          height: 630,
          padding: "52px 52px 0 64px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Mark size={58} />
        <div style={{ display: "flex", marginTop: 44 }}>{await headline(title, { width: 640, height: 250, most: 88, color: PAGE })}</div>
        {line && (
          <div style={{ display: "flex", marginTop: 30, fontFamily: SANS, fontSize: 28, textWrap: "balance", lineHeight: 1.4, color: "#e6ded3" }}>
            {line}
          </div>
        )}
        {quote && (
          <div style={{ display: "flex", flexDirection: "column", marginTop: 32, fontFamily: WORD }}>
            <div style={{ display: "flex", fontSize: 30, lineHeight: 1.35, textWrap: "balance" }}>{`“${quote.words}”`}</div>
            <div style={{ display: "flex", marginTop: 8, fontFamily: SANS, fontSize: 22, color: GOLD }}>{quote.ref}</div>
          </div>
        )}
      </div>
      <ArchWindow src={src} width={390} style={{ position: "absolute", right: 56, bottom: 56 }} />
    </div>,
    SHARE_SIZE,
  );
}
