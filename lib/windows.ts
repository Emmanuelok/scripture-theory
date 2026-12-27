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
  "/in-the-bible": "lamp-stand",
  "/read": "read",
  "/read/build": "read-build",
  "/bible/translations": "translations",
  "/memory": "memory",
  "/bible/my": "my-bible",
  "/two-tongues": "two-tongues",
  "/every-tongue": "pentecost",
  "/bedside": "bedside",
  "/bible/voices": "witnesses",
  "/people": "family",
  "/word": "tablets",
  "/leave": "handed-down",
  "/jesus": "jesus",
  "/timeline": "timeline",
  "/atlas": "atlas",
  "/places": "atlas",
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
  "/vocation/seminary": "lamp-stand",
  "/vocation/discerning-schools": "plumb",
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
  genesis: "creation",
  exodus: "red-sea",
  leviticus: "altar",
  numbers: "serpent-pole",
  deuteronomy: "tablets",
  joshua: "jericho",
  judges: "torch-jar",
  ruth: "wheat",
  "1samuel": "sling",
  "2samuel": "crown",
  "1kings": "temple",
  "2kings": "chariot",
  "1chronicles": "covenant",
  "2chronicles": "menorah",
  ezra: "read",
  nehemiah: "rebuilt",
  esther: "sceptre",
  job: "whirlwind",
  psalms: "hymns",
  proverbs: "gem",
  ecclesiastes: "hourglass",
  songofsongs: "lilies",
  isaiah: "coal",
  jeremiah: "potter",
  lamentations: "tears",
  ezekiel: "wheels",
  daniel: "lion",
  hosea: "heart",
  joel: "locust",
  amos: "plumb",
  obadiah: "eagle",
  jonah: "great-fish",
  micah: "ploughshare",
  nahum: "tower",
  habakkuk: "bare-tree",
  zephaniah: "song",
  haggai: "workshop",
  zechariah: "lamp-stand",
  malachi: "sun-wings",
  matthew: "manger",
  mark: "nets",
  luke: "home-road",
  john: "vine",
  acts: "pentecost",
  romans: "chain",
  "1corinthians": "gifts",
  "2corinthians": "clay-jar",
  galatians: "fruit",
  ephesians: "soldier",
  philippians: "open-hands",
  colossians: "eternity",
  "1thessalonians": "trumpet",
  "2thessalonians": "lighthouse",
  "1timothy": "shepherd",
  "2timothy": "laurel",
  titus: "sprout",
  philemon: "door-light",
  hebrews: "veil",
  james: "jar",
  "1peter": "cornerstone",
  "2peter": "whats-new",
  "1john": "flame-heart",
  "2john": "disciplines",
  "3john": "communion",
  jude: "glory",
  revelation: "new-city",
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
