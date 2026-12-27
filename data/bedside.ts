import { passageName, type TablePassage } from "@/lib/table-passages";

/* ──────────────────────────────────────────────────────────────────
   Bedside: passages to say with someone who is dying, or whose memory is
   fading. Whole passages, in whichever Bible they grew up with.
────────────────────────────────────────────────────────────────── */

export type Door = "dying" | "memory";
const at = (title: string, glass: string, book: string, chapter: number, from: number, to: number): TablePassage => ({ title, glass, book, chapter, from, to });

export const DYING: TablePassage[] = [
  at("The Lord is my shepherd", "shepherd", "psalms", 23, 1, 6),
  at("Many rooms", "new-city", "john", 14, 1, 6),
  at("You are Mine", "name-book", "isaiah", 43, 1, 3),
  at("Nothing can part us", "flame-heart", "romans", 8, 35, 39),
  at("My help comes from the Lord", "sun-wings", "psalms", 121, 1, 8),
  at("If I make my bed in the depths", "stars", "psalms", 139, 7, 12),
  at("I am the resurrection", "stone-away", "john", 11, 25, 26),
  at("No more tears", "tears", "revelation", 21, 1, 5),
  at("Into Your hands", "open-hands", "psalms", 31, 1, 5),
  at("Your servant in peace", "lamp-stand", "luke", 2, 29, 32),
  at("The Lord bless you", "sun-wings", "numbers", 6, 24, 26),
];
export const AFTER: TablePassage[] = [
  at("Those who have fallen asleep", "door-light", "1thessalonians", 4, 13, 18),
  at("Precious in His sight", "gem", "psalms", 116, 1, 15),
  at("Jesus wept", "tears", "john", 11, 32, 44),
];
export const MEMORY: TablePassage[] = [
  at("The Lord is my shepherd", "shepherd", "psalms", 23, 1, 6),
  { ...at("Our Father", "open-hands", "matthew", 6, 9, 13), prayer: true },
  at("God so loved the world", "serpent-pole", "john", 3, 16, 17),
  at("Make a joyful noise", "song", "psalms", 100, 1, 5),
  at("Blessed are they", "beatitudes", "matthew", 5, 3, 10),
  at("The shepherds hear it", "manger", "luke", 2, 8, 14),
  at("God is our refuge", "tower", "psalms", 46, 1, 7),
  at("Wings like eagles", "eagle", "isaiah", 40, 28, 31),
  at("The Lord bless you", "sun-wings", "numbers", 6, 24, 26),
];
/** Hymns by their id in data/hymns.ts, each free to print everywhere. */
export const MEMORY_HYMNS = ["amazing-grace", "what-a-friend", "rock-of-ages", "holy-holy-holy", "it-is-well"];

/** The Bibles most often learned by heart in each language, asked for by name. */
export const LEARNED = ["KJV", "DRA", "ASV", "BSB", "RVR1909", "LUT1912", "LSG", "ALMEIDA", "TWIAK", "TWIAS", "YORUBA", "IGBO", "CUV", "SVD"] as const;

export type Line = { text: string; source?: { label: string; href: string } };
/** Few lines, each one to act on. The page says who wrote them and who has not checked them yet. */
export const SITTING: Record<Door, Line[]> = {
  dying: [
    { text: "Say your name each time you come in." },
    { text: "Keep speaking. In a small study in 2020, some dying people’s brains still answered sound hours before death. Nobody can say how much they understood.", source: { label: "University of British Columbia", href: "https://www.eurekalert.org/news-releases/641957" } },
    { text: "Four things worth saying, from Dr. Ira Byock, a palliative care doctor: Please forgive me. I forgive you. Thank you. I love you.", source: { label: "The Four Things That Matter Most", href: "https://www.simonandschuster.com/books/The-Four-Things-That-Matter-Most-10th-Anniversary-Edition/Ira-Byock/9781476748535" } },
    { text: "Silence is not failure. Hold a hand and let one line be enough." },
    { text: "Ask the nurse about anything you see or hear that worries you." },
  ],
  memory: [
    { text: "Begin a line, and wait. Let them finish it." },
    { text: "If the words don’t come, say them together. It is not a test." },
    { text: "Sing. Well-known hymns and the Lord’s Prayer are at the heart of one service made for people with dementia, where a tune has brought the words back without a hymn sheet.", source: { label: "Alzheimer’s Society", href: "https://www.alzheimers.org.uk/dementia-together-magazine/june-july-2018/spiritual-connections-dementia-friendly-worship" } },
    { text: "The same psalm every day is not too much." },
  ],
};

export const readingName = (p: TablePassage) => `${p.title}, ${passageName(p)}`;
