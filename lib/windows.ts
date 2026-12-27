import { SECTIONS, activeSection, locate, type SectionId } from "@/lib/site-map";

/* ──────────────────────────────────────────────────────────────────
   THE WINDOWS

   ScriptureID is a hall with seven windows, one for each day of
   Genesis 1:1–2:3, and each room of the site is one of them:

     Today     day 1, light            Library   day 5, fish and birds
     Bible     day 2, the waters       Together  day 6, the two
     Grow      day 3, the fruit tree   Me        day 7, rest
     Pray      day 4, sun and moon

   Every page inside a room has a window of its own as well, drawn as
   stained glass: solid colours, cut by lead. The pictures are vectors
   in /public/glass; this file says which page owns which picture.
────────────────────────────────────────────────────────────────── */

export const ROOM_ORDER: SectionId[] = [
  "today",
  "bible",
  "grow",
  "pray",
  "library",
  "together",
  "me",
];

/** Pictures that share a page's address, without the leading slash. */
const BY_PATH: Record<string, string> = {
  "/": "about",
  "/today": "today",
  "/hours": "hours",
  "/devotional": "devotional",
  "/calendar": "calendar",
  "/pray/nations": "nations",
  "/bible": "bible",
  "/search": "search",
  "/read": "read",
  "/read/build": "read-build",
  "/bible/translations": "translations",
  "/memory": "memory",
  "/bible/my": "my-bible",
  "/jesus": "jesus",
  "/timeline": "timeline",
  "/atlas": "atlas",
  "/verse": "bible",
  "/lens": "accessibility",
  "/pray": "pray",
  "/practices": "practices",
  "/listen": "listen",
  "/examen": "examen",
  "/secret-place": "secret-place",
  "/pray/live": "live",
  "/pray/wall": "wall",
  "/persecuted": "persecuted",
  "/lament": "lament",
  "/forgive": "forgive",
  "/heal": "heal",
  "/fast": "fast",
  "/rule": "rule",
  "/sabbath": "sabbath",
  "/family": "family",
  "/marriage": "marriage",
  "/parenting": "parenting",
  "/communion": "communion",
  "/gospel": "gospel",
  "/new-believer": "new-believer",
  "/start": "start",
  "/onboarding": "start",
  "/course": "course",
  "/track": "track",
  "/cohort": "cohort",
  "/course/lead": "lead",
  "/disciple": "disciple",
  "/gifts": "gifts",
  "/fruit": "fruit",
  "/calling": "calling",
  "/vocation": "vocation",
  "/apologetics": "apologetics",
  "/grow": "parenting",
  "/resources": "resources",
  "/resources/topical-index": "topical",
  "/resources/glossary": "glossary",
  "/resources/creeds": "creeds",
  "/resources/disciplines": "disciplines",
  "/catechism": "glossary",
  "/figures": "figures",
  "/apostles": "apostles",
  "/beatitudes": "beatitudes",
  "/armor": "armor",
  "/seven-words": "seven-words",
  "/hymns": "hymns",
  "/sermon-library": "sermon-library",
  "/sermons": "sermons",
  "/kids": "kids",
  "/together": "together",
  "/connect": "connect",
  "/connect/claim": "claim",
  "/connect/dashboard": "dashboard",
  "/witness": "witness",
  "/witness/share": "share",
  "/sending": "sending",
  "/disciple/journey": "journey",
  "/give": "give",
  "/me": "me",
  "/saved": "saved",
  "/account": "account",
  "/accessibility": "accessibility",
  "/help": "help",
  "/about": "about",
  "/beliefs": "beliefs",
  "/privacy": "privacy",
  "/whats-new": "whats-new",
  "/roadmap": "roadmap",
  "/explore": "figures",
  "/feedback": "share",
  "/offline": "listen",
  "/admin": "account",
};

/** Each book of the Bible opens on the picture nearest its own story. */
const BY_BOOK: Record<string, string> = {
  genesis: "today",
  exodus: "calling",
  leviticus: "devotional",
  numbers: "journey",
  deuteronomy: "glossary",
  joshua: "disciple",
  judges: "sermon-library",
  ruth: "disciplines",
  "1-samuel": "heal",
  "2-samuel": "hymns",
  "1-kings": "connect",
  "2-kings": "examen",
  "1-chronicles": "timeline",
  "2-chronicles": "practices",
  ezra: "read",
  nehemiah: "read-build",
  esther: "creeds",
  job: "apologetics",
  psalms: "hymns",
  proverbs: "topical",
  ecclesiastes: "hours",
  "song-of-solomon": "marriage",
  isaiah: "lament",
  jeremiah: "vocation",
  lamentations: "lament",
  ezekiel: "figures",
  daniel: "fast",
  hosea: "forgive",
  joel: "gifts",
  amos: "dashboard",
  obadiah: "atlas",
  jonah: "sending",
  micah: "beatitudes",
  nahum: "apologetics",
  habakkuk: "listen",
  zephaniah: "help",
  haggai: "course",
  zechariah: "practices",
  malachi: "whats-new",
  matthew: "beatitudes",
  mark: "seven-words",
  luke: "lead",
  john: "jesus",
  acts: "translations",
  romans: "gospel",
  "1-corinthians": "communion",
  "2-corinthians": "devotional",
  galatians: "fruit",
  ephesians: "armor",
  philippians: "persecuted",
  colossians: "about",
  "1-thessalonians": "sermon-library",
  "2-thessalonians": "hours",
  "1-timothy": "lead",
  "2-timothy": "read",
  titus: "disciplines",
  philemon: "forgive",
  hebrews: "beliefs",
  james: "memory",
  "1-peter": "dashboard",
  "2-peter": "whats-new",
  "1-john": "memory",
  "2-john": "share",
  "3-john": "family",
  jude: "help",
  revelation: "witness",
};

function strip(path: string): string {
  const p = path.split("?")[0].split("#")[0];
  return p.length > 1 && p.endsWith("/") ? p.slice(0, -1) : p || "/";
}

/** The file name (no extension) of the window that belongs to this address. */
export function windowFor(path: string): string {
  let p = strip(path);
  const book = /^\/(?:bible|verse)\/([^/]+)/.exec(p)?.[1];
  if (book && BY_BOOK[book]) return BY_BOOK[book];
  while (p && p !== "/") {
    if (BY_PATH[p]) return BY_PATH[p];
    p = p.slice(0, p.lastIndexOf("/"));
  }
  const room = activeSection(path);
  if (room) return BY_PATH[SECTIONS.find((s) => s.id === room)!.href] ?? "about";
  return "about";
}

export function bookWindow(slug: string): string {
  return BY_BOOK[slug] ?? "bible";
}

/** Which of the seven windows this address stands under. Null outside the rooms. */
export function roomFor(path: string): SectionId | null {
  const p = strip(path);
  if (p === "/" || p === "/explore") return null;
  return activeSection(p) ?? locate(p)?.section.id ?? null;
}

/**
 * The same answer as roomFor, small enough to run before first paint, so a
 * page never flashes in the wrong colour. [prefix, room], longest first.
 */
export function roomTable(): [string, string][] {
  const out = new Map<string, string>();
  for (const s of SECTIONS) {
    out.set(s.href, s.id);
    for (const g of s.groups) for (const i of g.items) if (!i.alias) out.set(i.href, s.id);
  }
  out.set("/verse", "bible");
  return [...out.entries()].sort((a, b) => b[0].length - a[0].length);
}

export const glass = (name: string) => `/glass/${name}.svg`;
