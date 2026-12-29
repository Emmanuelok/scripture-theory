import { NextResponse } from "next/server";
import { availableTranslations, translations } from "@/lib/bible";
import { editionPath } from "@/lib/bible-catalogue";
import { editionTotals, worldEditions } from "@/lib/server/bible/editions";

export function GET() {
  const ids = availableTranslations();
  const study = ids.map(id => {
    const { name, language, abbrev, bundled } = translations[id];
    return {
      id, name, language, abbrev, scope: "Complete Bible", offline: bundled,
      href: `/bible/translations?q=${encodeURIComponent(id)}#editions`,
    };
  });
  const online = worldEditions.map(({ id, name, language, abbrev, scope, iso }) => ({
    id, name, language, abbrev, scope, iso, offline: false, href: editionPath(id),
  }));
  return NextResponse.json({ totals: editionTotals(ids), editions: [...study, ...online] });
}
