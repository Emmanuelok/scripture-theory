// The 66 books: our id, the USFM code, the OSIS name and the chapter count.
/** @type {{ id: string, code: string, osis: string, chapters: number, order: number }[]} */
export const BOOKS = [
  ["genesis", "GEN", "Gen", 50], ["exodus", "EXO", "Exod", 40], ["leviticus", "LEV", "Lev", 27],
  ["numbers", "NUM", "Num", 36], ["deuteronomy", "DEU", "Deut", 34], ["joshua", "JOS", "Josh", 24],
  ["judges", "JDG", "Judg", 21], ["ruth", "RUT", "Ruth", 4], ["1samuel", "1SA", "1Sam", 31],
  ["2samuel", "2SA", "2Sam", 24], ["1kings", "1KI", "1Kgs", 22], ["2kings", "2KI", "2Kgs", 25],
  ["1chronicles", "1CH", "1Chr", 29], ["2chronicles", "2CH", "2Chr", 36], ["ezra", "EZR", "Ezra", 10],
  ["nehemiah", "NEH", "Neh", 13], ["esther", "EST", "Esth", 10], ["job", "JOB", "Job", 42],
  ["psalms", "PSA", "Ps", 150], ["proverbs", "PRO", "Prov", 31], ["ecclesiastes", "ECC", "Eccl", 12],
  ["songofsongs", "SNG", "Song", 8], ["isaiah", "ISA", "Isa", 66], ["jeremiah", "JER", "Jer", 52],
  ["lamentations", "LAM", "Lam", 5], ["ezekiel", "EZK", "Ezek", 48], ["daniel", "DAN", "Dan", 12],
  ["hosea", "HOS", "Hos", 14], ["joel", "JOL", "Joel", 3], ["amos", "AMO", "Amos", 9],
  ["obadiah", "OBA", "Obad", 1], ["jonah", "JON", "Jonah", 4], ["micah", "MIC", "Mic", 7],
  ["nahum", "NAM", "Nah", 3], ["habakkuk", "HAB", "Hab", 3], ["zephaniah", "ZEP", "Zeph", 3],
  ["haggai", "HAG", "Hag", 2], ["zechariah", "ZEC", "Zech", 14], ["malachi", "MAL", "Mal", 4],
  ["matthew", "MAT", "Matt", 28], ["mark", "MRK", "Mark", 16], ["luke", "LUK", "Luke", 24],
  ["john", "JHN", "John", 21], ["acts", "ACT", "Acts", 28], ["romans", "ROM", "Rom", 16],
  ["1corinthians", "1CO", "1Cor", 16], ["2corinthians", "2CO", "2Cor", 13], ["galatians", "GAL", "Gal", 6],
  ["ephesians", "EPH", "Eph", 6], ["philippians", "PHP", "Phil", 4], ["colossians", "COL", "Col", 4],
  ["1thessalonians", "1TH", "1Thess", 5], ["2thessalonians", "2TH", "2Thess", 3], ["1timothy", "1TI", "1Tim", 6],
  ["2timothy", "2TI", "2Tim", 4], ["titus", "TIT", "Titus", 3], ["philemon", "PHM", "Phlm", 1],
  ["hebrews", "HEB", "Heb", 13], ["james", "JAS", "Jas", 5], ["1peter", "1PE", "1Pet", 5],
  ["2peter", "2PE", "2Pet", 3], ["1john", "1JN", "1John", 5], ["2john", "2JN", "2John", 1],
  ["3john", "3JN", "3John", 1], ["jude", "JUD", "Jude", 1], ["revelation", "REV", "Rev", 22],
].map(([id, code, osis, chapters], i) => ({ id, code, osis, chapters, order: i + 1 }));

export const byCode = new Map(BOOKS.map((b) => [b.code, b]));
export const byOsis = new Map(BOOKS.map((b) => [b.osis, b]));
export const byId = new Map(BOOKS.map((b) => [b.id, b]));
