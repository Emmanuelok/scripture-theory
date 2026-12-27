import { ImageResponse } from "next/og";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";
import { FACTS } from "@/lib/facts";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const runtime = "edge";
export const alt = `Read the Bible in ${FACTS.bibles} trusted translations on Scripture Theory. It is free, has no ads, and keeps JESUS at the center.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "row",
          background:
            "radial-gradient(55% 70% at 75% 50%, rgba(249,115,22,0.36), transparent 65%), linear-gradient(180deg, #0f172a 0%, #1c0f0a 100%)",
          color: "#fdf6ec",
          padding: "72px 88px",
          fontFamily: "serif",
          position: "relative",
        }}
      >
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              fontSize: 24,
              color: "#fdba74",
              letterSpacing: 6,
              textTransform: "uppercase",
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 9999,
                border: "2px solid #fdba74",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 18,
                fontWeight: 700,
                color: "#fdba74",
              }}
            >
              ST
            </div>
            <div>Scripture Theory · The Bible</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", marginTop: 80 }}>
            <div style={{ fontSize: 152, lineHeight: 1.0, fontWeight: 300 }}>
              The <span style={{ color: "#fb923c", fontStyle: "italic" }}>Word</span>
            </div>
            <div
              style={{
                fontSize: 30,
                color: "#fed7aa",
                marginTop: 26,
                maxWidth: 720,
                lineHeight: 1.4,
              }}
            >
              {`Read ${FACTS.bibles} trusted translations in ${FACTS.bibleLanguages} languages, none made by AI, with the Hebrew and Greek words behind them, always free and ad-free.`}
            </div>
          </div>

          <div
            style={{
              marginTop: "auto",
              paddingTop: 32,
              borderTop: "1px solid rgba(253, 186, 116, 0.35)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              fontSize: 22,
            }}
          >
            <div style={{ fontStyle: "italic", color: "#fed7aa" }}>
              &ldquo;{bible("2 Timothy 3:16 | All Scripture is God-breathed")}.&rdquo;
            </div>
            <div
              style={{
                color: "#fdba74",
                letterSpacing: 4,
                textTransform: "uppercase",
                fontSize: 16,
                marginLeft: 24,
                whiteSpace: "nowrap",
              }}
            >
              2 Tim 3:16
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
