import { bookWindow } from "@/lib/windows";

/* ──────────────────────────────────────────────────────────────────
   A PICTURE FOR EVERYTHING

   Every story, hymn, topic, week and day on ScriptureID stands under a
   window of its own. This file reads what a thing is called and which
   passage it comes from, and answers with the windows that suit it,
   best first. `hang` then dresses a whole list so that no two
   neighbours carry the same glass.

   The names are files in /public/glass.
────────────────────────────────────────────────────────────────── */

export type Subject = { title: string; reference?: string; about?: string };

/** Passages with a window of their own: [book slug, from chapter, to chapter, window]. */
const PASSAGES: [string, number, number, string][] = [
  ["genesis", 1, 1, "creation"],
  ["genesis", 2, 2, "sprout"],
  ["genesis", 3, 3, "shattered"],
  ["genesis", 6, 9, "ark"],
  ["genesis", 11, 11, "tower"],
  ["genesis", 12, 15, "stars"],
  ["genesis", 16, 27, "tent"],
  ["genesis", 28, 28, "door-light"],
  ["genesis", 37, 50, "coat"],
  ["exodus", 1, 2, "basket"],
  ["exodus", 3, 4, "burning-bush"],
  ["exodus", 12, 12, "hyssop"],
  ["exodus", 14, 15, "red-sea"],
  ["exodus", 19, 20, "tablets"],
  ["exodus", 25, 40, "menorah"],
  ["numbers", 21, 21, "serpent-pole"],
  ["deuteronomy", 6, 6, "door"],
  ["1samuel", 17, 17, "sling"],
  ["1kings", 19, 19, "whirlwind"],
  ["psalms", 1, 1, "wheat"],
  ["psalms", 19, 19, "day-sky"],
  ["psalms", 23, 23, "shepherd"],
  ["psalms", 27, 27, "door-light"],
  ["psalms", 30, 30, "day-light"],
  ["psalms", 42, 42, "tears"],
  ["psalms", 46, 46, "quiet"],
  ["psalms", 51, 51, "hyssop"],
  ["psalms", 67, 67, "nations"],
  ["psalms", 84, 84, "temple"],
  ["psalms", 90, 90, "hourglass"],
  ["psalms", 91, 91, "eagle"],
  ["psalms", 103, 103, "heart"],
  ["psalms", 119, 119, "lamp-stand"],
  ["psalms", 121, 121, "tabor"],
  ["psalms", 126, 126, "wheat"],
  ["psalms", 127, 128, "sprout"],
  ["psalms", 139, 139, "search"],
  ["isaiah", 6, 6, "coal"],
  ["isaiah", 7, 7, "manger"],
  ["isaiah", 9, 9, "manger"],
  ["isaiah", 30, 30, "quiet"],
  ["isaiah", 40, 40, "eagle"],
  ["isaiah", 43, 43, "desert"],
  ["isaiah", 53, 53, "lamb"],
  ["isaiah", 55, 55, "jar"],
  ["isaiah", 61, 61, "bound"],
  ["ezekiel", 34, 34, "shepherd"],
  ["ezekiel", 36, 37, "white-heart"],
  ["zechariah", 4, 4, "lamp-stand"],
  ["matthew", 1, 2, "manger"],
  ["matthew", 3, 3, "jordan"],
  ["matthew", 4, 4, "desert"],
  ["matthew", 5, 5, "lamp-stand"],
  ["matthew", 6, 6, "lilies"],
  ["matthew", 7, 7, "rock-house"],
  ["matthew", 8, 8, "storm-boat"],
  ["matthew", 11, 11, "open-hands"],
  ["matthew", 13, 13, "sprout"],
  ["matthew", 16, 16, "rock-key"],
  ["matthew", 17, 17, "tabor"],
  ["matthew", 26, 26, "gethsemane"],
  ["matthew", 27, 27, "calvary"],
  ["matthew", 28, 28, "stone-away"],
  ["mark", 1, 1, "nets"],
  ["mark", 4, 4, "storm-boat"],
  ["mark", 10, 10, "beloved"],
  ["mark", 14, 14, "gethsemane"],
  ["luke", 2, 2, "manger"],
  ["luke", 9, 9, "tabor"],
  ["luke", 13, 13, "door"],
  ["luke", 15, 15, "home-road"],
  ["luke", 23, 23, "three-crosses"],
  ["luke", 24, 24, "emmaus"],
  ["john", 1, 1, "eternity"],
  ["john", 3, 3, "serpent-pole"],
  ["john", 4, 4, "jar"],
  ["john", 6, 6, "communion"],
  ["john", 7, 7, "jar"],
  ["john", 8, 8, "door-light"],
  ["john", 10, 10, "shepherd"],
  ["john", 11, 11, "stone-away"],
  ["john", 13, 13, "jar"],
  ["john", 14, 14, "door-light"],
  ["john", 15, 15, "vine"],
  ["john", 17, 17, "together"],
  ["john", 19, 19, "calvary"],
  ["john", 20, 20, "stone-away"],
  ["acts", 1, 1, "ascension"],
  ["acts", 2, 2, "pentecost"],
  ["romans", 1, 1, "day-sky"],
  ["romans", 3, 3, "target"],
  ["romans", 5, 5, "calvary"],
  ["romans", 6, 6, "jordan"],
  ["romans", 8, 8, "chain"],
  ["romans", 10, 10, "emmaus"],
  ["romans", 12, 12, "altar"],
  ["1corinthians", 11, 11, "communion"],
  ["1corinthians", 12, 14, "gifts"],
  ["1corinthians", 15, 15, "stone-away"],
  ["2corinthians", 4, 4, "clay-jar"],
  ["2corinthians", 5, 5, "sprout"],
  ["2corinthians", 9, 9, "give"],
  ["galatians", 5, 5, "fruit"],
  ["galatians", 6, 6, "together"],
  ["ephesians", 2, 2, "cornerstone"],
  ["ephesians", 5, 5, "lilies"],
  ["ephesians", 6, 6, "soldier"],
  ["philippians", 2, 2, "open-hands"],
  ["philippians", 3, 3, "laurel"],
  ["colossians", 1, 1, "eternity"],
  ["1thessalonians", 4, 4, "trumpet"],
  ["2timothy", 3, 3, "bible"],
  ["2timothy", 4, 4, "laurel"],
  ["hebrews", 1, 1, "glory"],
  ["hebrews", 4, 4, "veil"],
  ["hebrews", 10, 10, "veil"],
  ["hebrews", 11, 11, "laurel"],
  ["hebrews", 12, 12, "target"],
  ["james", 1, 1, "crown"],
  ["1peter", 1, 1, "lamb"],
  ["1peter", 2, 2, "cornerstone"],
  ["1john", 1, 1, "hyssop"],
  ["1john", 4, 4, "flame-heart"],
  ["revelation", 1, 1, "sun-wings"],
  ["revelation", 4, 5, "glory"],
  ["revelation", 7, 7, "nations"],
  ["revelation", 21, 22, "new-city"],
];

/** Words with windows of their own. The first match in a title wins. */
const WORDS: [RegExp, string[]][] = [
  [/trinity|father, son|one god\b|triune/i, ["eternity", "glory"]],
  [/passover|blood\b|cleans|confess/i, ["hyssop", "lamb"]],
  [/lamb\b/i, ["lamb", "hyssop"]],
  [/betray|gethsemane|watch and pray/i, ["gethsemane", "commend"]],
  [/it is finished|crucif|atone|cross\b|what he did|calvary|death of christ/i, ["calvary", "three-crosses", "thorns"]],
  [/risen|resurrect|easter|death has lost|empty tomb|eyewitness/i, ["stone-away", "emmaus", "day-light"]],
  [/ascen/i, ["ascension"]],
  [/maranatha|second coming|return of|come again|coming\b|clouds descending|last things/i, ["trumpet", "new-city", "sun-wings"]],
  [/heaven|new creation|new earth|forever|glorif/i, ["new-city", "paradise", "glory"]],
  [/hell\b|judg/i, ["day-sky", "tower"]],
  [/incarnat|became flesh|became man|christmas|bethlehem|born is|emmanuel|expected|nativity/i, ["manger", "eternity"]],
  [/baptis|baptiz/i, ["jordan", "robe"]],
  [/born again|new life|new birth|regenerat|begin/i, ["sprout", "white-heart", "day-light"]],
  [/pentecost|fill me|tongues to sing/i, ["pentecost", "flame-heart"]],
  [/spirit|comforter|fire\b/i, ["pentecost", "olive-dove", "flame-heart", "torch-jar"]],
  [/shepherd|sheep/i, ["shepherd", "lamb"]],
  [/abba|father/i, ["home-road", "beloved", "robe"]],
  [/repent|come home|welcome home|prodigal|returning/i, ["home-road", "door-light"]],
  [/forgiv|reconcil|bitter|debt|grudge|enem|conflict/i, ["forgive", "olive-dove", "hyssop"]],
  [/guilt|shame|forgiven|grace|mercy|kindness/i, ["robe", "home-road", "open-hands"]],
  [/broken|contrite|hypocrit|contradict/i, ["shattered", "potter", "heart"]],
  [/supper|table|bread|communion|eucharist|hospital/i, ["communion", "wheat", "jar"]],
  [/sabbath|rest\b|still\b|quiet|sleep|burnout|peace/i, ["quiet", "sabbath", "lilies", "bedside"]],
  [/storm|flood|sea\b|waves/i, ["storm-boat", "ark", "great-fish"]],
  [/anxi|worry|cares?\b|contentment|fret/i, ["lilies", "open-hands", "quiet"]],
  [/fear|courage|afraid/i, ["lion", "lighthouse", "sling"]],
  [/anger|wrath|tongue|speech/i, ["coal", "whirlwind"]],
  [/pride|humility|humble|increase/i, ["tower", "open-hands", "crown"]],
  [/doubt|silent|silence|does god exist|hidden/i, ["door-light", "eclipse", "emmaus"]],
  [/tempt|lust|self-control|fight|armou?r|battle|fortress|warfare/i, ["soldier", "desert", "tower"]],
  [/suffer|evil|trial|persecut|cast down/i, ["thorns", "lion", "clay-jar", "bound"]],
  [/grief|tears|lament|mourn|weep|sown|loved one|death/i, ["tears", "wheat", "weeping-city"]],
  [/sick|heal/i, ["heal", "serpent-pole", "sun-wings"]],
  [/lonel|friend|one another|unity|one body|together|belong|household|fellowship/i, ["together", "potter", "communion"]],
  [/church\b|people of god|local church/i, ["cornerstone", "together", "lamp-stand"]],
  [/discourag|depress|weary|weakness|strength|hold you|held|underneath/i, ["eagle", "clay-jar", "open-hands"]],
  [/hope|wait|patien|advent/i, ["lighthouse", "bare-tree", "day-light"]],
  [/joy|morning|sing|praise|worship|song|bless/i, ["song", "day-light", "hymns", "trumpet"]],
  [/love|delight/i, ["heart", "beloved", "flame-heart"]],
  [/marriage|bride|single/i, ["marriage", "lilies"]],
  [/child|parent|kids|famil/i, ["family", "parenting", "sprout"]],
  [/work\b|vocation|craft|steward/i, ["workshop", "ploughshare", "wheat"]],
  [/money|gener|possess|give\b|giving|tith/i, ["give", "gem", "open-hands"]],
  [/justice|poor|serve|servant|serving/i, ["plumb", "jar", "ploughshare"]],
  [/envy|jealous/i, ["gem", "bare-tree"]],
  [/wisdom|wise|fear of the lord|decision|guidance|search me|proverb/i, ["gem", "search", "lamp-stand"]],
  [/lamp|light|sees|vision|open my eyes/i, ["lamp-stand", "torch-jar", "door-light"]],
  [/age\b|aging|time\b|endure|persever|carry|finish/i, ["hourglass", "laurel", "bare-tree"]],
  [/science|miracle|creat|image of|world\b|heavens|creatures/i, ["creation", "day-sky", "day-lights", "day-creatures"]],
  [/religions?\b|nations|tribe|tongue|commission|mission|sent\b|evangel|lost\b|tell someone|witness/i, ["nations", "sending", "nets", "emmaus"]],
  [/discipl|follow|walk|narrow|pilgrim|steps|journey|path/i, ["emmaus", "nets", "disciple", "home-road"]],
  [/bible|scripture|word\b|god-breathed|stand forever|letter/i, ["read", "bible", "lamp-stand", "handed-down"]],
  [/pray|ask\b|fast|secret|altar/i, ["pray", "secret-place", "altar", "coal"]],
  [/king|lord\b|crown|reign|kingdom|surrender|behold|majest/i, ["crown", "sceptre", "glory"]],
  [/sin\b|fall\b|fallen|law\b|command/i, ["target", "tablets", "shattered"]],
  [/covenant|promise|abraham|faithful/i, ["stars", "covenant", "tent"]],
  [/exodus|deliver|free|slavery|chain|salvation|saved|believe/i, ["chain", "red-sea", "door"]],
  [/exile|return|rebuil|wall|restor/i, ["rebuilt", "weeping-city", "workshop"]],
  [/temple|holy\b|holiness|sanctif/i, ["temple", "coal", "menorah"]],
  [/rock\b|foundation|trust|faith|sure\b/i, ["rock-house", "cornerstone", "rock-key"]],
  [/grow|fruit|vine|harvest|abide/i, ["vine", "fruit", "wheat"]],
  [/gift|calling|purpose|good works/i, ["gifts", "calling", "workshop"]],
  [/prophet|gospel|good news|news/i, ["trumpet", "gospel", "sun-wings"]],
  [/jesus|christ|i am|son of/i, ["jesus", "crown", "sun-wings", "tabor"]],
];

const BOOK_NAMES: Record<string, string> = {
  psalm: "psalms",
  songofsolomon: "songofsongs",
};

/** "1 John 4:19" → ["1john", 4]. Reads only the first reference it finds. */
export function readReference(ref: string): [string, number] | null {
  const m = /^\s*((?:[123]\s*)?[A-Za-z][A-Za-z ]*?)\s+(\d+)/.exec(ref);
  if (!m) return null;
  const key = m[1].toLowerCase().replace(/\s+/g, "");
  return [BOOK_NAMES[key] ?? key, Number(m[2])];
}

/** Every window that suits this subject, best first. Never empty. */
export function picturesFor({ title, reference, about }: Subject): string[] {
  const out: string[] = [];
  const add = (names: string[]) => {
    for (const n of names) if (!out.includes(n)) out.push(n);
  };
  const words = (s: string) => WORDS.filter(([re]) => re.test(s)).map(([, names]) => names);

  const inTitle = words(title);
  if (inTitle[0]) add(inTitle[0].slice(0, 1));
  const place = reference ? readReference(reference) : null;
  if (place) {
    const hit = PASSAGES.find(([b, from, to]) => b === place[0] && place[1] >= from && place[1] <= to);
    if (hit) add([hit[3]]);
  }
  for (const w of inTitle) add(w);
  if (place) {
    const book = bookWindow(place[0]);
    if (book !== "bible") add([book]);
  }
  if (about) for (const w of words(about).slice(0, 4)) add(w);
  if (!out.length) add(["read", "lamp-stand", "emmaus", "door-light"]);
  return out;
}

export const pictureFor = (s: Subject): string => picturesFor(s)[0];

/** Windows for one verse, best first: its passage's own, then what its words name, then its book's. */
export function versePictures(reference: string, english: string): string[] {
  const place = readReference(reference);
  const own = place && PASSAGES.find(([b, from, to]) => b === place[0] && place[1] >= from && place[1] <= to)?.[3];
  const named = WORDS.filter(([re]) => re.test(english)).flatMap(([, names]) => names.slice(0, 2));
  const book = place ? bookWindow(place[0]) : "bible";
  return [...new Set([...(own ? [own] : []), ...named, book, "lamp-stand", "door-light", "glory", "vine", "quiet", "stars"])];
}

/**
 * One window for each item of a list, chosen so that nothing repeats within
 * sight of itself: each item takes the best of its windows that the last few
 * before it have not used.
 */
export function hang(subjects: Subject[], near = 9): string[] {
  const used: string[] = [];
  for (const s of subjects) {
    const all = picturesFor(s);
    const recent = used.slice(-near);
    let best = all.find((n) => !used.includes(n)) ?? all.find((n) => !recent.includes(n));
    // A thing whose own window is far better than the rest keeps it if it can.
    if (!recent.includes(all[0])) best = all[0];
    used.push(best ?? all[used.length % all.length]);
  }
  return used;
}

/* ── Lists small enough to dress by hand ───────────────────────── */

export const STORY_WINDOW: Record<string, string> = {
  creation: "creation",
  noah: "ark",
  abraham: "stars",
  joseph: "coat",
  "moses-baby": "basket",
  "moses-burning-bush": "burning-bush",
  passover: "hyssop",
  "david-goliath": "sling",
  "psalm-23": "shepherd",
  "daniel-lions": "lion",
  christmas: "manger",
  "jesus-calms-storm": "storm-boat",
  cross: "three-crosses",
  easter: "stone-away",
  pentecost: "pentecost",
  "jesus-loves-me": "beloved",
};

export const HYMN_WINDOW: Record<string, string> = {
  "amazing-grace": "chain",
  "be-thou-my-vision": "door-light",
  "holy-holy-holy": "eternity",
  "when-i-survey": "calvary",
  "and-can-it-be": "bound",
  "christ-the-lord-is-risen": "stone-away",
  "great-is-thy-faithfulness": "day-light",
  "it-is-well": "quiet",
  "come-thou-fount": "jar",
  "come-thou-long-expected": "manger",
  "o-come-o-come-emmanuel": "lamp-stand",
  "praise-to-the-lord": "trumpet",
  "rock-of-ages": "cornerstone",
  "a-mighty-fortress": "tower",
  "i-surrender-all": "open-hands",
  "what-a-friend": "together",
  "all-creatures": "day-beasts",
  "let-us-break-bread": "communion",
  "lo-he-comes": "sun-wings",
  "o-for-a-thousand": "pentecost",
  "facing-a-task-unfinished": "nations",
};

export const QUESTION_WINDOW: Record<string, string> = {
  "god-exists": "day-sky",
  "bible-reliable": "handed-down",
  "bible-contradictions": "read",
  "jesus-rose": "stone-away",
  "jesus-deity": "crown",
  "evil-suffering": "thorns",
  "science-faith": "day-lights",
  "other-religions": "nations",
  hell: "door",
  sexuality: "lilies",
  hypocrites: "clay-jar",
  "old-violence": "plumb",
  miracles: "red-sea",
  "salvation-by-faith": "calvary",
};

/** The twelve stages of the discipleship path, by number. */
export const STAGE_WINDOW: Record<number, string> = {
  1: "jar",
  2: "home-road",
  3: "jordan",
  4: "pentecost",
  5: "read",
  6: "secret-place",
  7: "together",
  8: "olive-dove",
  9: "workshop",
  10: "thorns",
  11: "lamp-stand",
  12: "wheat",
};

export const SEASON_WINDOW: Record<string, string> = {
  advent: "lamp-stand",
  christmas: "manger",
  epiphany: "whats-new",
  "ordinary-pre-lent": "sprout",
  lent: "desert",
  "holy-week": "calvary",
  easter: "stone-away",
  "pentecost-season": "pentecost",
  "ordinary-after-pentecost": "vine",
};

export const FEAST_WINDOW: Record<string, string> = {
  "christmas-eve": "stars",
  christmas: "manger",
  "epiphany-day": "whats-new",
  "ash-wednesday": "coal",
  "palm-sunday": "palms",
  "maundy-thursday": "communion",
  "good-friday": "three-crosses",
  "holy-saturday": "eclipse",
  "easter-day": "stone-away",
  ascension: "ascension",
  "pentecost-day": "pentecost",
  "trinity-sunday": "eternity",
  "all-saints": "witness",
  "christ-the-king": "crown",
};

export const ERA_WINDOW: Record<string, string> = {
  "before-time": "eternity",
  creation: "creation",
  patriarchs: "stars",
  exodus: "red-sea",
  "judges-kings": "crown",
  prophets: "coal",
  return: "rebuilt",
  "the-silence": "quiet",
  advent: "three-crosses",
  "early-church": "pentecost",
  "until-He-comes": "trumpet",
};

export const REGION_WINDOW: Record<string, string> = {
  "garden-eden": "paradise",
  patriarchs: "tent",
  "exodus-wandering": "desert",
  "conquest-judges": "jericho",
  "united-kingdom": "temple",
  "divided-kingdom": "weeping-city",
  "second-temple": "manger",
  apostolic: "nations",
};

/** The courses of the track. */
export const COURSE_WINDOW: Record<string, string> = {
  foundations: "cornerstone",
  "story-of-god": "creation",
  disciplines: "secret-place",
  sermon: "tabor",
  making: "nets",
  knowing: "glory",
};

export const PLAN_WINDOW: Record<string, string> = {
  john: "vine",
  "sermon-on-mount": "tabor",
  james: "jar",
  "1john": "flame-heart",
  psalms: "hymns",
  proverbs: "gem",
  romans: "chain",
  nt90: "pentecost",
  "bible-year": "creation",
};

export const BEATITUDE_WINDOWS = ["open-hands", "tears", "lamb", "wheat", "jar", "white-heart", "olive-dove", "thorns"];

/** One window for each week of a course, by week number. */
export function weekWindows(weeks: { week: number; title: string; tagline: string; scripture: { ref: string } }[]): Record<number, string> {
  const names = hang(weeks.map((w) => ({ title: w.title, reference: w.scripture.ref, about: w.tagline })));
  return Object.fromEntries(weeks.map((w, i) => [w.week, names[i]]));
}
