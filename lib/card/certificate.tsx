import { headline } from "@/lib/card/headline";
import { ArchWindow, DISPLAY, HALL, LEAD, Mark, PAGE, SANS, WORD, draw, windowPicture } from "@/lib/card/kit";

const WIDTH = 1600;
const HEIGHT = 1100;

/** A certificate: the course's window in the hall, and the page beside it. */
export async function certificate({
  glass,
  lead,
  name,
  did,
  title,
  facts,
  quote,
}: {
  glass: string;
  lead: string;
  name: string;
  did: string;
  title: string;
  facts: [string, string][];
  quote: { words: string; ref: string };
}) {
  const src = await windowPicture(glass);
  return draw(
    <div style={{ width: WIDTH, height: HEIGHT, display: "flex", background: PAGE, color: HALL }}>
      <div
        style={{
          width: 600,
          height: HEIGHT,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-end",
          position: "relative",
          background: HALL,
          paddingBottom: 96,
        }}
      >
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 176, background: LEAD, display: "flex" }} />
        <div style={{ position: "absolute", top: 72, left: 72, display: "flex" }}>
          <Mark size={64} />
        </div>
        <ArchWindow src={src} width={456} />
      </div>
      <div style={{ width: 1000, height: HEIGHT, display: "flex", flexDirection: "column", padding: "96px 88px 80px" }}>
        <div style={{ display: "flex", fontFamily: SANS, fontSize: 26, color: "#5d534b" }}>{lead}</div>
        <div style={{ display: "flex", marginTop: 30 }}>{await headline(name, { width: 820, height: 230, most: 108, color: HALL })}</div>
        <div style={{ display: "flex", marginTop: 44, fontFamily: SANS, fontSize: 28, color: "#5d534b" }}>{did}</div>
        <div style={{ display: "flex", marginTop: 20 }}>{await headline(title, { width: 820, height: 150, most: 58, color: "#9c2a12" })}</div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: "auto" }}>
          <div style={{ display: "flex", fontFamily: WORD, fontSize: 30, lineHeight: 1.4, maxWidth: 780, textWrap: "balance" }}>
            {`“${quote.words}”`}
          </div>
          <div style={{ display: "flex", marginTop: 8, fontFamily: SANS, fontSize: 22, color: "#5d534b" }}>{quote.ref}</div>
          <div style={{ display: "flex", gap: 72, marginTop: 44, paddingTop: 28, borderTop: `3px solid ${HALL}` }}>
            {facts.map(([label, value]) => (
              <div key={label} style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", fontFamily: SANS, fontSize: 20, color: "#5d534b" }}>{label}</div>
                <div style={{ display: "flex", marginTop: 4, fontFamily: DISPLAY, fontSize: 30 }}>{value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>,
    { width: WIDTH, height: HEIGHT },
    { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  );
}

/** The name as typed, kept short and plain. Someone may leave it empty. */
export const cleanName = (raw: string | null | undefined, otherwise = "Beloved believer") =>
  (raw ?? "").replace(/[<>]/g, "").slice(0, 60).trim() || otherwise;

export const cleanFact = (raw: string | null, max = 40) => (raw ?? "").replace(/[<>]/g, "").slice(0, max).trim();

export const todayInWords = () =>
  new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
