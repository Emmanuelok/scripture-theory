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
  const world = JSON.parse(readFileSync(join(root, "data/bibles/world.json"), "utf8"));
  const codes = JSON.parse(readFileSync(join(root, "data/bibles/language-codes.json"), "utf8"));
  // BBE is part of the default reader. A licensed, optional ESV is
  // included separately at runtime only on servers where it is enabled.
  const standard = versions.map(v => codes[v.iso.split("-")[0]]).concat("eng");
  if (standard.some(code => !code)) throw Error("Missing Bible language code");
  const whole = world.filter(v => v.scope === "Complete Bible");
  const languages = list => new Set(standard.concat(list.map(v => v.iso))).size;
  return {
    editions: standard.length + world.length,
    editionLanguages: languages(world),
    englishEditions: standard.filter(code => code === "eng").length + world.filter(v => v.iso === "eng").length,
    bibles: standard.length + whole.length,
    bibleLanguages: languages(whole),
    offline: versions.length,
    newTestaments: world.filter(v => v.scope === "New Testament").length,
    oldTestaments: world.filter(v => v.scope === "Old Testament").length,
    collections: world.filter(v => v.scope === "Other collection").length,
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
