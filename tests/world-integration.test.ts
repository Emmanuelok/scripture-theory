import { expect, it } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { readEdition } from "@/lib/server/bible/world";
import { worldEditions } from "@/lib/server/bible/editions";

// Optional pre-release verification. Routine tests use deterministic fixtures.
it.runIf(process.env.CHECK_BIBLE_SOURCES === "1")("opens chapters in the worldwide reader", async () => {
  const queue = [...worldEditions];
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
        if (books.length !== t.books || count !== t.chapters) {
          throw Error(`Coverage changed to ${books.length} books, ${count} chapters`);
        }
        if (text.pages) {
          if (t.id === "pdf-kng-1905") {
            const end = await readEdition(t, "REV", "22");
            if (text.pages.first !== 5 || end?.text.pages?.last !== 1208) throw Error("Bad scan range");
            for (const p of (await import("@/data/bibles/kikongo-parts.json")).default) {
              const bytes = readFileSync("public/scripture/" + p.file);
              if (createHash("sha256").update(bytes).digest("hex") !== p.sha256) throw Error("Invalid part " + p.file);
            }
            continue;
          }
          const pdf = readFileSync("public/scripture/khmer-ulb.pdf");
          if (t.id !== "pdf-khm-ulb" || text.pages.first !== 3 ||
              createHash("sha256").update(pdf).digest("hex") !== "0f74b9ccff19f44ce64507ecddcc7f2fc1d3699435b20348d93f11bae07e2729" ||
              (await readEdition(t, "REV", "22"))?.text.pages?.first !== 1348) {
            throw Error("Invalid original pages");
          }
          continue;
        }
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
  expect(failed).toBe(0);
}, 700000);
