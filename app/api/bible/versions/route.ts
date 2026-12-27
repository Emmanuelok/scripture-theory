import { NextResponse } from "next/server";
import { translations } from "@/data/bible/translations";
import { availableTranslations } from "@/lib/bible";
import { HELD } from "@/lib/server/bible/http";
import { manifest } from "@/lib/server/bible/store";
import type { BundledId } from "@/data/bible/translations";

/** GET /api/bible/versions — every Bible a reader can open, whose work it is, and what each one holds. */
export function GET() {
  const versions = availableTranslations().map((id) => {
    const t = translations[id];
    const m = t.bundled ? manifest[id as BundledId] : undefined;
    return {
      ...t,
      ...(m ? { verses: m.verses, features: m.features, printedTogether: m.joined.length, leftOut: m.absent, sourceFile: m.source } : {}),
    };
  });
  return NextResponse.json({ ok: true, versions }, { headers: { "Cache-Control": HELD, "X-May-Keep": "1" } });
}
