#!/usr/bin/env node
// Counts what the site really holds and writes data/facts.json, which is the
// only place a page may take such a number from. tests/facts.test.ts counts again.
//
//   node --no-warnings scripts/facts.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(import.meta.url), "../..");
export function count(root = ROOT) {
  const versions = JSON.parse(readFileSync(join(root, "data/bibles/versions.json"), "utf8"));
  const nations = readFileSync(join(root, "data/nations.ts"), "utf8");
  const locales = readFileSync(join(root, "data/gospel-i18n.ts"), "utf8");
  return {
    // whole Bibles in our own files
    bibles: versions.length,
    // their languages; two spellings of one language (Asante and Akuapem Twi) count once
    bibleLanguages: new Set(versions.map((v) => v.language.replace(/ \(.*$/, ""))).size,
    // nations and territories with a page to pray from
    nations: new Set([...nations.matchAll(/\biso: "([A-Z]{2})"/g)].map((m) => m[1])).size,
    // languages the menus, the Gospel and the prayers can be read in
    siteLanguages: JSON.parse(/localeOrder: LocaleCode\[\] = (\[[^\]]*\])/.exec(locales)[1]).length,
  };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const facts = count();
  writeFileSync(join(ROOT, "data/facts.json"), `${JSON.stringify(facts, null, 2)}\n`);
  console.log(facts);
}
