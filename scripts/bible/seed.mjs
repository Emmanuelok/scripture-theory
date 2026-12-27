#!/usr/bin/env node
// Writes data/bible/seed.json: the five short psalms the Today page and the
// search box on a reader's own device carry with them, word for word from our
// Berean files. tests/bible-files.test.ts fails if they ever differ.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, rows } from "./read.mjs";

const PSALMS = [1, 23, 100, 117, 150];
const out = PSALMS.map((chapter) => ({ book: "psalms", chapter, translation: "BSB", verses: rows("BSB", "psalms", chapter).map(({ v, t }) => ({ v, t })) }));
writeFileSync(join(ROOT, "data/bible/seed.json"), "[\n" + out.map((c) => JSON.stringify(c)).join(",\n") + "\n]\n");
