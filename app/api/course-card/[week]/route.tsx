import { COURSE_WEEKS } from "@/data/course";
import { cleanFact, cleanName } from "@/lib/card/certificate";
import { headline } from "@/lib/card/headline";
import { ArchWindow, GOLD, HALL, LEAD, Mark, PAGE, SANS, WORD, draw, fit, windowPicture } from "@/lib/card/kit";
import { weekWindows } from "@/lib/pictures";
import { nested } from "@/lib/quote";

export const runtime = "nodejs";
export const revalidate = 86_400;

const WINDOWS = weekWindows(COURSE_WEEKS);

export async function GET(req: Request, { params }: { params: Promise<{ week: string }> }) {
  const { week: asked } = await params;
  const week = COURSE_WEEKS.find((w) => w.week === Number(asked));
  if (!week) return new Response("Not found", { status: 404 });
  const q = new URL(req.url).searchParams;
  const name = cleanName(q.get("name"), "");
  const score = cleanFact(q.get("score"));
  const src = await windowPicture(WINDOWS[week.week]);
  const verse = week.memoryVerse;
  const line = [`Week ${week.week} of 12, complete`, name && `by ${name}`, score && `quiz ${score}`].filter(Boolean).join(", ");
  return draw(
    <div style={{ width: 1200, height: 630, display: "flex", position: "relative", background: HALL, color: PAGE }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 92, background: LEAD, display: "flex" }} />
      <div style={{ width: 780, height: 630, padding: "48px 40px 34px 64px", display: "flex", flexDirection: "column" }}>
        <Mark size={52} />
        <div style={{ display: "flex", marginTop: 34, fontFamily: SANS, fontSize: 25, color: GOLD }}>{line}</div>
        <div style={{ display: "flex", marginTop: 16 }}>{await headline(week.title, { width: 640, height: 150, most: 76, color: PAGE })}</div>
        <div style={{ display: "flex", marginTop: 20, fontFamily: SANS, fontSize: 25, lineHeight: 1.35, color: "#e6ded3" }}>{week.tagline}</div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: "auto", paddingBottom: 4 }}>
          <div style={{ display: "flex", fontFamily: WORD, fontSize: fit(verse.text, 660, 120, 1.32, 30, 20), lineHeight: 1.32 }}>
            {`“${nested(verse.text)}”`}
          </div>
          <div style={{ display: "flex", marginTop: 6, fontFamily: SANS, fontSize: 21, color: GOLD }}>{verse.ref}</div>
        </div>
      </div>
      <ArchWindow src={src} width={378} style={{ position: "absolute", right: 44, bottom: 56 }} />
    </div>,
    { width: 1200, height: 630 },
    { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  );
}
