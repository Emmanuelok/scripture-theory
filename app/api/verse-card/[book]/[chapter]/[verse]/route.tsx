import { getBook } from "@/data/bible/canon";
import { DEFAULT_TRANSLATION, isTranslationId, translations, type TranslationId } from "@/data/bible/translations";
import { getChapterServer } from "@/lib/bible-corpus";
import { headline } from "@/lib/card/headline";
import { ArchWindow, DISPLAY, GOLD, HALL, LEAD, Mark, PAGE, PaneCut, SANS, WORD, draw, fit, isWindowName, windowPicture } from "@/lib/card/kit";
import { isRightToLeft, needsShaping, shape } from "@/lib/card/shaped";
import { versePictures } from "@/lib/pictures";
import { SITE_HOST } from "@/lib/site-url";
import type { ReactElement } from "react";

export const runtime = "nodejs";
export const revalidate = 604800; // a week

/* ──────────────────────────────────────────────────────────────────
   Verse card · a verse to send, standing under its own window.

   Query parameters (all optional, all safe to combine):
     translation  BSB | WEB | KJV | …  (default BSB)
     template     minimal | classic | sunrise | aurora | banner | quiet
     palette      light | dark | sepia | midnight | olive | dawn
     aspect       square | story | landscape
     align        center | left
     size         auto | s | m | l | xl
     glass        the name of a window (default: the one for this passage)
     mark         1 | 0     show the ScriptureID mark
     caption      (override the verse text — for personal phrasing; the card then says
                   so, and does not carry the name of a Bible)
     subtitle     (override the reference label)
     t            (accepted for old links and ignored: the words always come
                   from our own copy of the Bible)
   The legacy ?theme=light|dark still works and maps onto palette. The names of
   templates and palettes are the first ones we used, so old links keep working.
────────────────────────────────────────────────────────────────── */

const ASPECT_DIMS = {
  square: { w: 1080, h: 1080 },
  story: { w: 1080, h: 1920 },
  landscape: { w: 1920, h: 1080 },
} as const;
type AspectId = keyof typeof ASPECT_DIMS;

/** Solid colours only. `block` is the second colour, for the big reference. */
type Palette = { bg: string; fg: string; muted: string; accent: string; block: string; onBlock: string };

const PALETTES: Record<string, Palette> = {
  light: { bg: PAGE, fg: HALL, muted: "#5d534b", accent: "#9c2a12", block: "#1c3aa8", onBlock: "#ffffff" },
  dark: { bg: HALL, fg: "#ffffff", muted: "#cfc6bb", accent: GOLD, block: GOLD, onBlock: HALL },
  sepia: { bg: "#f3dfa6", fg: HALL, muted: "#5a4722", accent: "#8a2a10", block: "#8a2a10", onBlock: "#ffffff" },
  midnight: { bg: "#14246a", fg: "#ffffff", muted: "#c9d3f5", accent: GOLD, block: GOLD, onBlock: HALL },
  olive: { bg: "#1c5b34", fg: "#ffffff", muted: "#cfe6d3", accent: GOLD, block: GOLD, onBlock: HALL },
  dawn: { bg: "#a02a18", fg: "#ffffff", muted: "#ffdccf", accent: GOLD, block: GOLD, onBlock: HALL },
};

const SIZE_SCALE: Record<string, number> = { s: 0.62, m: 0.76, auto: 0.88, l: 0.94, xl: 1 };

type Args = {
  src: string;
  words: string;
  refText: string;
  credit: string;
  p: Palette;
  align: "left" | "center";
  mark: boolean;
  W: number;
  H: number;
  scale: number;
  wide: boolean;
  story: boolean;
};

const side = (a: Args) =>
  a.align === "center" ? ("center" as const) : isRightToLeft(a.words) ? ("flex-end" as const) : ("flex-start" as const);

/** The words of the verse alone, as large as the box lets them be. */
async function setVerse(a: Args, width: number, height: number, color: string) {
  if (needsShaping(a.words)) {
    const set = await shape(a.words, { width, height, most: 96, scale: a.scale }, color, a.align);
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img src={set.src} width={set.width} height={set.height} />;
  }
  return (
    <div
      style={{
        display: "flex",
        maxWidth: width,
        fontFamily: WORD,
        fontSize: Math.round(fit(a.words, width, height, 1.32, 116, 24) * a.scale),
        lineHeight: 1.32,
        color,
        textAlign: a.align,
        justifyContent: side(a),
        textWrap: "balance",
      }}
    >
      {a.words}
    </div>
  );
}

/** The verse and what it is, set to fill a box. */
async function words(a: Args, box: { width: number; height: number; color?: string; accent?: string; muted?: string }) {
  const { width, height, color = a.p.fg, accent = a.p.accent, muted = a.p.muted } = box;
  const refSize = a.story ? 54 : 46;
  return (
    <div style={{ display: "flex", flexDirection: "column", width, height, alignItems: side(a), justifyContent: "center", textAlign: a.align }}>
      {await setVerse(a, width, height - refSize * 2.6, color)}
      <div style={{ display: "flex", marginTop: refSize * 0.6, fontFamily: DISPLAY, fontSize: refSize, color: accent }}>{a.refText}</div>
      <div style={{ display: "flex", marginTop: 6, fontFamily: SANS, fontSize: refSize * 0.5, color: muted }}>{a.credit}</div>
    </div>
  );
}

const full = { width: "100%", height: "100%", display: "flex", position: "relative" } as const;

/** The passage's window, standing whole on solid colour. */
async function templateWindow(a: Args) {
  if (a.wide) {
    return (
      <div style={{ ...full, background: a.p.bg }}>
        <div style={{ display: "flex", flexDirection: "column", padding: "72px 0 64px 96px", width: 1130, justifyContent: "space-between" }}>
          <div style={{ display: "flex", height: 72 }}>{a.mark && <Mark size={68} color={a.p.fg} />}</div>
          {await words(a, { width: 1010, height: 800 })}
        </div>
        <ArchWindow src={a.src} width={690} style={{ position: "absolute", right: 60, bottom: 0 }} />
      </div>
    );
  }
  const long = a.words.length > 260;
  const w = a.story ? (long ? 640 : 780) : long ? 330 : a.words.length < 90 ? 470 : 400;
  const top = a.story ? 150 : 64;
  const box = a.H - top - Math.round((w * 4) / 3) - (a.story ? 90 : 30) - (a.mark ? (a.story ? 170 : 96) : 50);
  return (
    <div style={{ ...full, flexDirection: "column", alignItems: side(a), background: a.p.bg, padding: `${top}px 84px 0` }}>
      <ArchWindow src={a.src} width={w} />
      <div style={{ display: "flex", marginTop: a.story ? 50 : 14 }}>
        {await words(a, { width: a.W - 168, height: box })}
      </div>
      {a.mark && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: a.story ? 92 : 36, display: "flex", justifyContent: "center" }}>
          <Mark size={a.story ? 72 : 50} color={a.p.fg} />
        </div>
      )}
    </div>
  );
}

/** A strip of glass, and the words on the page below it. */
async function templatePage(a: Args) {
  const cut = a.wide ? { width: 760, height: a.H } : { width: a.W, height: a.story ? 880 : 430 };
  const room = a.wide ? { width: 960, height: a.H - 190 } : { width: a.W - 160, height: a.H - cut.height - (a.story ? 200 : 128) };
  return (
    <div style={{ ...full, flexDirection: a.wide ? "row" : "column", background: a.p.bg }}>
      <PaneCut src={a.src} {...cut} />
      <div style={{ display: "flex", background: LEAD, ...(a.wide ? { width: 10, height: a.H } : { width: a.W, height: 10 }) }} />
      <div style={{ display: "flex", flex: 1, flexDirection: "column", alignItems: side(a), padding: a.wide ? "40px 90px" : "20px 80px 0" }}>
        {await words(a, room)}
        {a.mark && (
          <div style={{ display: "flex", marginTop: a.story ? 40 : 14 }}>
            <Mark size={a.story ? 68 : a.wide ? 60 : 48} color={a.p.fg} />
          </div>
        )}
      </div>
    </div>
  );
}

/** Glass from edge to edge, with the words on one solid pane set into it. */
async function templateGlass(a: Args) {
  const w = a.wide ? 1060 : a.W - 170;
  const h = a.wide ? 720 : a.story ? 980 : 720;
  return (
    <div style={{ ...full, background: LEAD }}>
      <PaneCut src={a.src} width={a.W} height={a.H} style={{ position: "absolute", left: 0, top: 0 }} />
      <div
        style={{
          position: "absolute",
          left: a.align === "left" && a.wide ? 90 : Math.round((a.W - w) / 2),
          top: a.story ? 640 : Math.round((a.H - h) / 2),
          width: w,
          height: h,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: a.p.bg,
          border: `12px solid ${LEAD}`,
        }}
      >
        {await words(a, { width: w - 130, height: h - 90 })}
      </div>
      {a.mark && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: a.story ? 100 : 40, display: "flex", justifyContent: "center" }}>
          <div style={{ display: "flex", background: LEAD, padding: "14px 26px" }}>
            <Mark size={a.story ? 64 : 46} />
          </div>
        </div>
      )}
    </div>
  );
}

/** The words inside an arch, with the picture as its border. */
async function templateArch(a: Args) {
  const outerH = a.H - (a.story ? 300 : 120);
  const outerW = a.wide ? 1240 : a.W - (a.story ? 120 : 110);
  const ring = a.story ? 84 : 66;
  const inW = outerW - ring * 2;
  const inH = outerH - ring;
  const round = (n: number) => ({ borderTopLeftRadius: n / 2, borderTopRightRadius: n / 2 });
  return (
    <div style={{ ...full, alignItems: "flex-end", justifyContent: "center", background: a.p.bg === PAGE ? HALL : a.p.bg }}>
      <div style={{ display: "flex", position: "relative", overflow: "hidden", width: outerW, height: outerH, background: LEAD, ...round(outerW) }}>
        <PaneCut src={a.src} width={outerW} height={outerH} style={{ position: "absolute", left: 0, top: 0 }} />
        <div
          style={{
            position: "absolute",
            left: ring,
            top: ring,
            width: inW,
            height: inH,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: PAGE,
            border: `12px solid ${LEAD}`,
            paddingTop: a.wide ? 90 : Math.round(inW * 0.2),
            ...round(inW),
          }}
        >
          {await words(a, {
            width: inW - (a.wide ? 220 : 150),
            height: inH - (a.wide ? 260 : Math.round(inW * 0.2) + 170),
            color: HALL,
            accent: "#9c2a12",
            muted: "#5d534b",
          })}
          {a.mark && (
            <div style={{ display: "flex", marginTop: 24 }}>
              <Mark size={a.story ? 66 : 46} color={HALL} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** The reference, very large, on a block of colour. */
async function templateBanner(a: Args) {
  const block = a.wide ? { width: 700, height: a.H } : { width: a.W, height: a.story ? 660 : 370 };
  const strip = a.wide ? { width: 150, height: a.H } : { width: a.W, height: a.story ? 170 : 96 };
  const room = a.wide ? { width: 880, height: a.H - 190 } : { width: a.W - 160, height: a.H - block.height - strip.height - (a.story ? 190 : 110) };
  const big = await headline(a.refText, {
    width: block.width - 150,
    height: block.height - (a.wide ? 320 : 150),
    most: a.story ? 190 : 150,
    color: a.p.onBlock,
  });
  return (
    <div style={{ ...full, flexDirection: a.wide ? "row" : "column", background: a.p.bg }}>
      <div style={{ ...block, display: "flex", flexDirection: "column", justifyContent: "flex-end", background: a.p.block, padding: a.wide ? "80px 70px" : "50px 76px 44px" }}>
        <div style={{ display: "flex" }}>{big}</div>
        <div style={{ display: "flex", marginTop: 16, fontFamily: SANS, fontSize: 24, color: a.p.onBlock }}>{a.credit}</div>
      </div>
      <PaneCut src={a.src} {...strip} />
      <div style={{ display: "flex", flex: 1, flexDirection: "column", alignItems: side(a), justifyContent: "center", padding: "0 80px" }}>
        {await setVerse(a, room.width, room.height, a.p.fg)}
        {a.mark && (
          <div style={{ display: "flex", marginTop: 34 }}>
            <Mark size={a.story ? 68 : 46} color={a.p.fg} />
          </div>
        )}
      </div>
    </div>
  );
}

/** Only the words. */
async function templateQuiet(a: Args) {
  const w = a.wide ? 1400 : a.W - 220;
  return (
    <div style={{ ...full, flexDirection: "column", alignItems: "center", justifyContent: "center", background: a.p.bg }}>
      {await words({ ...a, scale: a.scale * 0.9 }, { width: w, height: a.H - (a.story ? 700 : 260) })}
      {a.mark && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: a.story ? 110 : 52, display: "flex", justifyContent: "center" }}>
          <Mark size={a.story ? 66 : 46} color={a.p.fg} />
        </div>
      )}
    </div>
  );
}

const TEMPLATE_FNS: Record<string, (a: Args) => Promise<ReactElement>> = {
  minimal: templateWindow,
  classic: templatePage,
  sunrise: templateArch,
  aurora: templateGlass,
  banner: templateBanner,
  quiet: templateQuiet,
};

/* ──────────────────────────────────────────────────────────────────
   Route handler
────────────────────────────────────────────────────────────────── */

function clamp(v: string | null, allowed: readonly string[], fallback: string): string {
  return v && (allowed as readonly string[]).includes(v) ? v : fallback;
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ book: string; chapter: string; verse: string }> },
) {
  const { book: bookId, chapter: chapterStr, verse: verseStr } = await params;
  const url = new URL(req.url);

  const asked = (url.searchParams.get("translation") ?? DEFAULT_TRANSLATION).toUpperCase();
  const translation: TranslationId = isTranslationId(asked) ? asked : DEFAULT_TRANSLATION;
  // Legacy theme= maps onto palette so old links keep working
  const legacyTheme = url.searchParams.get("theme");
  const paletteId = clamp(
    url.searchParams.get("palette") ?? (legacyTheme === "dark" ? "dark" : null),
    Object.keys(PALETTES),
    "light",
  );
  const template = clamp(url.searchParams.get("template"), Object.keys(TEMPLATE_FNS), "minimal");
  const aspect = clamp(url.searchParams.get("aspect"), Object.keys(ASPECT_DIMS), "square") as AspectId;
  const align = clamp(url.searchParams.get("align"), ["center", "left"], "center") as
    | "center"
    | "left";
  const sizeKey = clamp(url.searchParams.get("size"), ["auto", "s", "m", "l", "xl"], "auto");
  const showMark = url.searchParams.get("mark") !== "0";

  const book = getBook(bookId);
  if (!book) return new Response("Unknown book", { status: 404 });
  const chapter = Number(chapterStr);
  const verseNum = Number(verseStr);
  if (Number.isNaN(chapter) || Number.isNaN(verseNum)) {
    return new Response("Invalid", { status: 400 });
  }

  // The words of the verse, from our own copy. A caption is the sender's own
  // phrasing: it is drawn as asked, but a Bible's name is put under it only
  // when the words are that Bible's.
  const chapterText = await getChapterServer(bookId, chapter, translation);
  const row = chapterText?.verses.find((v) => v.v <= verseNum && (v.to ?? v.v) >= verseNum);
  if (!row) return new Response("Verse not found", { status: 404 });
  const caption = (url.searchParams.get("caption") ?? "").trim();
  let verseText = caption || row.t;
  const letters = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, " ").trim();
  const ownWords = Boolean(caption) && !` ${letters(row.t)} `.includes(` ${letters(caption)} `);
  // Safety guard so the editor can't break the renderer with a giant blob
  if (verseText.length > 800) verseText = verseText.slice(0, 800) + "…";

  const meta = translations[translation];
  // The credit line is set in Latin letters, and an Arabic or Chinese name inside it comes out in the wrong order.
  const abbrev = !meta ? translation : /^[\p{Script=Latin}\p{N}\p{P}\s]+$/u.test(meta.abbrev) ? meta.abbrev : meta.nameEn;
  const defaultRef = `${book.name === "Psalms" ? "Psalm" : book.name} ${chapter}:${verseNum}`;
  const refOverride = (url.searchParams.get("subtitle") ?? "").trim();
  const ref = (refOverride || defaultRef).slice(0, 80);
  const credit = `${ownWords ? "In the sender’s own words" : abbrev}, ${SITE_HOST}`;

  // The window is chosen from the English words, whatever language the card is in.
  const english =
    translation === DEFAULT_TRANSLATION
      ? row.t
      : ((await getChapterServer(bookId, chapter, DEFAULT_TRANSLATION))?.verses.find((v) => v.v === verseNum)?.t ?? "");
  const glassAsked = url.searchParams.get("glass") ?? "";
  const src = await windowPicture(
    glassAsked && isWindowName(glassAsked) ? glassAsked : versePictures(`${book.name} ${chapter}`, english)[0],
  );
  const { w: W, h: H } = ASPECT_DIMS[aspect];

  return draw(
    <div style={{ width: W, height: H, display: "flex" }}>
      {await (TEMPLATE_FNS[template] ?? TEMPLATE_FNS.minimal)({
        src,
        words: verseText,
        refText: ref,
        credit,
        p: PALETTES[paletteId] ?? PALETTES.light,
        align,
        mark: showMark,
        W,
        H,
        scale: SIZE_SCALE[sizeKey] ?? SIZE_SCALE.auto,
        wide: aspect === "landscape",
        story: aspect === "story",
      })}
    </div>,
    { width: W, height: H },
    { "Cache-Control": "public, s-maxage=604800, stale-while-revalidate=2592000" },
  );
}
