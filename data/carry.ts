import quotations from "@/data/quotes/data-carry.json";
import { TOPICS } from "@/data/resources/topics";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

/* ──────────────────────────────────────────────────────────────────
   What are you carrying? Sixteen things a person brings to God, each with a
   whole passage to read, a few verses already gathered under its topic, a
   prayer out of Scripture to say, and one thing to do next.

   Import this only on the server: it brings the whole topical index with it.
   Pages hand the component the small list from carryPaths().
────────────────────────────────────────────────────────────────── */

export type CarryPath = {
  id: string;
  label: string;
  glass: string;
  /** One or two sentences, from the topic's own page. */
  opening: string;
  passage: { book: string; chapter: number; from: number; to: number };
  verses: { ref: string; text: string }[];
  prayer: { ref: string; text: string };
  /** What to do when the screen is put down. */
  act: string;
  next: { href: string; label: string };
  topic: string;
  /** Things that can be too heavy to carry alone: the help lines are shown. */
  heavy?: true;
};

const path = (
  id: string, label: string, glass: string, topic: string,
  [book, chapter, from, to]: [string, number, number, number],
  prayer: { ref: string; text: string }, act: string, next: { href: string; label: string }, heavy?: true,
): CarryPath => {
  const t = TOPICS.find((x) => x.slug === topic);
  if (!t) throw new Error(`carry: no topic ${topic}`);
  return { id, label, glass, topic, opening: t.blurb, passage: { book, chapter, from, to }, verses: t.verses.slice(0, 3), prayer, act, next, ...(heavy ? { heavy } : {}) };
};

const PATHS: CarryPath[] = [
  path("anxious", "Anxious", "lilies", "anxiety", ["matthew", 6, 25, 34], { ref: "Psalm 94:19", text: bible("Psalm 94:19") },
    "Name the one thing out loud to God, in your own words.", { href: "/pray", label: "Pray the Lord’s Prayer slowly" }),
  path("afraid", "Afraid", "storm-boat", "fear", ["mark", 4, 35, 41], { ref: "Psalm 56:3", text: bible("Psalm 56:3") },
    "Tell somebody you trust what you are afraid of.", { href: "/pray", label: "Pray" }, true),
  path("grieving", "Grieving", "tears", "grief", ["john", 11, 17, 44], { ref: "Psalm 56:8", text: bible("Psalm 56:8") },
    "Say the name of the one you miss.", { href: "/lament", label: "Write a lament" }, true),
  path("lonely", "Lonely", "stars", "loneliness", ["psalms", 139, 1, 18], { ref: "Psalm 25:16", text: bible("Psalm 25:16") },
    "Send one person a message before the day ends.", { href: "/connect", label: "Find a church near you" }, true),
  path("doubting", "Doubting", "door", "doubt", ["john", 20, 24, 31], { ref: "Mark 9:24", text: bible("Mark 9:24 | I do … my unbelief") },
    "Put your question into one plain sentence, and keep it.", { href: "/apologetics", label: "Honest questions" }),
  path("tempted", "Tempted", "armor", "temptation", ["matthew", 4, 1, 11], { ref: "Psalm 141:4", text: bible("Psalm 141:4") },
    "Leave the room, or put the thing out of reach.", { href: "/armor", label: "The armour of God" }),
  path("angry", "Angry", "burning-bush", "anger", ["ephesians", 4, 25, 32], { ref: "Psalm 139:23–24", text: bible("Psalm 139:23-24") },
    "Wait until tomorrow before you answer.", { href: "/forgive", label: "The forgiveness walk" }),
  path("discouraged", "Discouraged", "bare-tree", "discouragement", ["1kings", 19, 3, 18], { ref: "Psalm 43:3", text: bible("Psalm 43:3") },
    "Eat something, and rest. God gave Elijah both before He gave him words.", { href: "/sabbath", label: "Plan a day of rest" }, true),
  path("sleepless", "Sleepless", "day-sky", "sleeplessness", ["psalms", 4, 1, 8], { ref: "Psalm 4:8", text: bible("Psalm 4:8") },
    "Turn the light low, and say the prayer again, slowly.", { href: "/hours", label: "Night prayer" }, true),
  path("repenting", "Repenting", "home-road", "repentance", ["luke", 15, 11, 24], { ref: "Psalm 51:1–2", text: bible("Psalm 51:1-2") },
    "Say plainly to God what you did. If you hurt someone, plan how you will tell them.", { href: "/examen", label: "The Daily Examen" }),
  path("hopeful", "Hopeful", "sun-wings", "hope", ["romans", 8, 18, 30], { ref: "Psalm 71:14", text: bible("Psalm 71:14") },
    "Tell someone why.", { href: "/witness", label: "Share your story" }),
  path("grateful", "Grateful", "wheat", "joy", ["psalms", 103, 1, 22], { ref: "Psalm 9:1", text: bible("Psalm 9:1") },
    "Thank one person for one particular thing.", { href: "/devotional", label: "Today’s devotional" }),
  path("peace", "Wanting peace", "olive-dove", "peace", ["john", 14, 15, 27], { ref: "Psalm 131:2", text: bible("Psalm 131:2") },
    "Sit for two minutes and do nothing.", { href: "/listen", label: "Listening prayer" }),
  path("silent", "When God is silent", "gethsemane", "when-god-is-silent", ["psalms", 13, 1, 6], { ref: "Psalm 22:2", text: bible("Psalm 22:2") },
    "Tell a pastor or a friend that it has been quiet.", { href: "/lament", label: "Write a lament" }, true),
  path("wisdom", "Needing wisdom", "rock-key", "wisdom", ["proverbs", 2, 1, 11], { ref: "1 Kings 3:9", text: bible("1 Kings 3:9") },
    "Ask one older believer what they see.", { href: "/vocation", label: "Listening for a calling" }),
  path("conflict", "Carrying conflict", "olive-dove", "conflict", ["romans", 12, 9, 21], { ref: "Psalm 19:14", text: bible("Psalm 19:14") },
    "Pray for the other person by name. If they are hurting you or you are not safe, tell somebody first.", { href: "/forgive", label: "The forgiveness walk" }, true),
];

export const carryPaths = (): CarryPath[] => PATHS;
