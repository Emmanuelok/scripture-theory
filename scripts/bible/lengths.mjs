#!/usr/bin/env node
// How many words each chapter has in the Berean Bible: data/bible/lengths.json
// Used to fit a reading to the minutes a reader has.  node scripts/bible/lengths.mjs
import { writeFileSync } from "node:fs";
import { BOOKS } from "./canon.mjs";
import { rows } from "./read.mjs";
const out = {};
for (const b of BOOKS) out[b.id] = Array.from({ length: b.chapters }, (_, i) => rows("BSB", b.id, i + 1).reduce((n, r) => n + r.t.split(/\s+/).filter(Boolean).length, 0));
writeFileSync(new URL("../../data/bible/lengths.json", import.meta.url), JSON.stringify(out).replace(/\],/g, "],\n") + "\n");
console.log(Object.values(out).flat().length, "chapters", Object.values(out).flat().reduce((a, b) => a + b, 0), "words");
