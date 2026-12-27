/* ──────────────────────────────────────────────────────────────────
   Quoting Scripture.

   Nothing on this site shows words of Scripture that somebody typed. A file
   that quotes says which verse and which words it wants:

     import table from "@/data/quotes/data-nations.json";
     const bible = quotesFrom(table);

     bible("John 3:16")                                    the whole verse
     bible("Matthew 28:19-20")                             verses run together
     bible("Psalm 23:1 WEB")                               another Bible than the BSB
     bible("Philippians 1:6 | He who began … Christ Jesus") from these words to those
     bible("Romans 3:23 | ^for all … of God")               the same, with a capital
     bible("Psalm 23:1-3 in lines")                       poetry, line by line
     bible("Isaiah 53:4-5 | Surely … sorrows || and by … healed")  two pieces, joined by “…”
     bible("Luke 19:10 | to seek … the lost ~")            without the full stop, inside a sentence

   `node scripts/bible/quotes.mjs` finds every such line in the code, cuts the
   words out of our Bible files and writes the small table each file reads, so
   the words travel with the page and never have to be fetched.
   tests/quotes.test.ts cuts them again and fails if one letter differs.
────────────────────────────────────────────────────────────────── */

export type Quote = (key: string) => string;

export function quotesFrom(table: Record<string, string>): Quote {
  return (key) => {
    const words = table[key];
    if (words === undefined) throw new Error(`No quotation “${key}”. Run: node scripts/bible/quotes.mjs`);
    return words;
  };
}

/** The Bible quoted when a reference does not name one. */
export const QUOTED_FROM = "BSB";

/** Printed once on every page that quotes, as publishers do. */
export const QUOTATION_NOTICE =
  "Scripture quotations are from the Berean Standard Bible (BSB), public domain, unless another Bible is named beside them.";

/**
 * Words of Scripture set inside our own double quotation marks: speech within
 * them takes single marks, as in print, and a mark whose partner was left
 * behind by the cut is dropped.
 */
export function nested(words: string): string {
  let open = 0;
  let out = "";
  for (const ch of words) {
    if (ch === "“") {
      open += 1;
      out += "‘";
    } else if (ch === "”") {
      if (open > 0) {
        open -= 1;
        out += "’";
      }
    } else out += ch;
  }
  while (open > 0) {
    const at = out.lastIndexOf("‘");
    out = out.slice(0, at) + out.slice(at + 1);
    open -= 1;
  }
  return out;
}
