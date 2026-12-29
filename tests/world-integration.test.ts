import { it } from "vitest";
import { createHash } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import { readEdition } from "@/lib/server/bible/world";
import { worldEditions } from "@/lib/server/bible/editions";

it.runIf(process.env.GITHUB_ACTIONS)("opens chapters in the worldwide reader", async () => {
  const queue = worldEditions.filter(t => t.iso === "eng" || [
    "gb-csielizabeth", "gb-mal1910", "sm-FreCrampon", "sm-VulgHetzenauer",
    "ao-pon_ssp", "ao-tpi_png", "ao-swh_onmm", "ao-gaz_oocs", "ao-hrv_iva", "ao-shr_buk", "ao-hui_png",
  ].includes(t.id));
  const total = queue.length;
  const seen = new Map<string, string>();
  let failed = 0;
  await Promise.all(Array.from({ length: 3 }, async () => {
    while (queue.length) {
      const t = queue.shift()!;
      try {
        const page = await readEdition(t);
        if (!page) throw Error("Missing");
        const { books, text } = page;
        const count = books.reduce((sum,b) => sum + b.chapters.length, 0);
        if (books.length !== t.books || count !== t.chapters) console.log("COVERAGE",t.id,books.length,count);
        const sample = text.content.flatMap(b => b.type === "verse" ? b.content.map(s =>
          typeof s === "string" ? s : "text" in s ? s.text : "") : []).join("").replace(/\s/g,"");
        if (!sample) throw Error("Empty");
        const key = t.iso + createHash("sha256").update(sample).digest("hex");
        if (seen.has(key)) console.log("REVIEW", t.id, seen.get(key));
        seen.set(key,t.id);
        if (t.scope === "Complete Bible" || t.iso === "eng") {
          const last = books.at(-1)!;
          if (!(await readEdition(t,last.id,String(last.chapters.at(-1))))) throw Error("Missing end");
        }
      } catch (error) {
        console.log("FAILED-EDITION", t.id, (error as Error).message.slice(0,60));
        failed++;
      }
      await sleep(45);
    }
  }));
  console.log("OPENED", total - failed, "FAILED", failed);
}, 700000);
