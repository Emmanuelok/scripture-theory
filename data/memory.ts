// Scripture Memory — a curated set of well-loved verses that have shaped the
// Church across centuries. Every text below is from the World English Bible
// (WEB, public domain). Hand-verified against the published WEB edition;
// never machine-translated.

import quotations from "@/data/quotes/data-memory.json";
import type { TranslationId } from "@/data/bible/translations";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export type Theme =
  | "jesus"
  | "gospel"
  | "father"
  | "spirit"
  | "discipleship"
  | "prayer"
  | "comfort"
  | "wisdom"
  | "mission"
  | "love";

export const themeLabels: Record<Theme, string> = {
  jesus: "Jesus",
  gospel: "The Gospel",
  father: "The Father",
  spirit: "The Spirit",
  discipleship: "Discipleship",
  prayer: "Prayer",
  comfort: "Comfort",
  wisdom: "Wisdom",
  mission: "Mission",
  love: "Love",
};

export type MemoryVerse = {
  id: string;
  ref: string;
  text: string;
  /** The Bible the words are from; empty for words a reader kept before we wrote it down. */
  translation: TranslationId | "";
  theme: Theme;
  why: string;
};

export const memoryVerses: MemoryVerse[] = [
  // — JESUS —
  {
    id: "john-1-1",
    ref: "John 1:1",
    translation: "WEB",
    theme: "jesus",
    text: bible("John 1:1 WEB"),
    why: "The foundation of every Christian confession of Christ: He is eternal, He is with the Father, He is God.",
  },
  {
    id: "john-1-14",
    ref: "John 1:14",
    translation: "WEB",
    theme: "jesus",
    text: bible("John 1:14 WEB"),
    why: "The Incarnation in a single sentence: the God who is became the man who moved into the neighborhood.",
  },
  {
    id: "john-14-6",
    ref: "John 14:6",
    translation: "WEB",
    theme: "jesus",
    text: bible("John 14:6 WEB"),
    why: "The Lord makes this claim in His own voice. Carry it with gentleness and fear.",
  },
  {
    id: "hebrews-13-8",
    ref: "Hebrews 13:8",
    translation: "WEB",
    theme: "jesus",
    text: bible("Hebrews 13:8 WEB"),
    why: "Twelve words that anchor every changing season to the unchanging Christ.",
  },
  {
    id: "philippians-2-9-11",
    ref: "Philippians 2:9–11",
    translation: "WEB",
    theme: "jesus",
    text: bible("Philippians 2:9-11 WEB"),
    why: "This is how history ends, with every knee bowing. Memorize it and the world will look different.",
  },

  // — THE GOSPEL —
  {
    id: "john-3-16",
    ref: "John 3:16",
    translation: "WEB",
    theme: "gospel",
    text: bible("John 3:16 WEB"),
    why: "The Gospel in one sentence from Jesus' own mouth.",
  },
  {
    id: "romans-6-23",
    ref: "Romans 6:23",
    translation: "WEB",
    theme: "gospel",
    text: bible("Romans 6:23 WEB"),
    why: "It sets the wage you earn beside the gift you receive, and that is the Gospel in one verse.",
  },
  {
    id: "romans-5-8",
    ref: "Romans 5:8",
    translation: "WEB",
    theme: "gospel",
    text: bible("Romans 5:8 WEB"),
    why: "Christ died for sinners, not for the worthy. Hold this verse against any voice that says God's love must be earned.",
  },
  {
    id: "ephesians-2-8-9",
    ref: "Ephesians 2:8–9",
    translation: "WEB",
    theme: "gospel",
    text: bible("Ephesians 2:8-9 WEB"),
    why: "Salvation is by grace, through faith, as a gift and not by works. Read it slowly before every sermon you preach to yourself.",
  },
  {
    id: "romans-10-9",
    ref: "Romans 10:9",
    translation: "WEB",
    theme: "gospel",
    text: bible("Romans 10:9 WEB"),
    why: "This is the simplest confession of saving faith. Memorize it so you can share it.",
  },
  {
    id: "2-corinthians-5-17",
    ref: "2 Corinthians 5:17",
    translation: "WEB",
    theme: "gospel",
    text: bible("2 Corinthians 5:17 WEB"),
    why: "This is who you are now, not who you used to be or who you fear you might become.",
  },
  {
    id: "1-john-1-9",
    ref: "1 John 1:9",
    translation: "WEB",
    theme: "gospel",
    text: bible("1 John 1:9 WEB"),
    why: "For every Christian still learning to bring their sins back into the light.",
  },

  // — THE FATHER —
  {
    id: "psalm-23-1",
    ref: "Psalm 23:1",
    translation: "WEB",
    theme: "father",
    text: bible("Psalm 23:1 WEB"),
    why: "Eight words that hold a whole posture of trust.",
  },
  {
    id: "psalm-46-1",
    ref: "Psalm 46:1",
    translation: "WEB",
    theme: "father",
    text: bible("Psalm 46:1 WEB"),
    why: "Carry this verse into every hard hour.",
  },
  {
    id: "jeremiah-29-11",
    ref: "Jeremiah 29:11",
    translation: "WEB",
    theme: "father",
    text: bible("Jeremiah 29:11 WEB"),
    why: "It was spoken first to exiles, and it is still spoken to anyone who feels far from home.",
  },
  {
    id: "isaiah-41-10",
    ref: "Isaiah 41:10",
    translation: "WEB",
    theme: "father",
    text: bible("Isaiah 41:10 WEB"),
    why: "Fear's most-cited cure in the whole Bible.",
  },

  // — THE SPIRIT —
  {
    id: "galatians-5-22-23",
    ref: "Galatians 5:22–23",
    translation: "WEB",
    theme: "spirit",
    text: bible("Galatians 5:22-23 WEB"),
    why: "Here is the portrait of a Spirit-filled life. Memorize it and pray it over yourself.",
  },
  {
    id: "acts-1-8",
    ref: "Acts 1:8",
    translation: "WEB",
    theme: "spirit",
    text: bible("Acts 1:8 WEB"),
    why: "The Lord's last word before His ascension, and the Church's marching orders.",
  },

  // — DISCIPLESHIP —
  {
    id: "matthew-28-19-20",
    ref: "Matthew 28:19–20",
    translation: "WEB",
    theme: "discipleship",
    text: bible("Matthew 28:19-20 WEB | Go and … the age"),
    why: "This is the Great Commission: every disciple is a maker of disciples.",
  },
  {
    id: "galatians-2-20",
    ref: "Galatians 2:20",
    translation: "WEB",
    theme: "discipleship",
    text: bible("Galatians 2:20 WEB"),
    why: "Paul's autobiography fits in one verse, and you can make it yours.",
  },
  {
    id: "luke-9-23",
    ref: "Luke 9:23",
    translation: "WEB",
    theme: "discipleship",
    text: bible("Luke 9:23 WEB | If anyone … follow me"),
    why: "This is costly grace, on the Lord's terms rather than ours.",
  },
  {
    id: "romans-12-1-2",
    ref: "Romans 12:1–2",
    translation: "WEB",
    theme: "discipleship",
    text: bible("Romans 12:1-2 WEB | Therefore I … your mind"),
    why: "This is how a disciple is shaped: the body offered and the mind renewed.",
  },

  // — PRAYER —
  {
    id: "philippians-4-6-7",
    ref: "Philippians 4:6–7",
    translation: "WEB",
    theme: "prayer",
    text: bible("Philippians 4:6-7 WEB"),
    why: "The antidote to anxiety, written in chains by Paul.",
  },
  {
    id: "1-thessalonians-5-16-18",
    ref: "1 Thessalonians 5:16–18",
    translation: "WEB",
    theme: "prayer",
    text: bible("1 Thessalonians 5:16-18 WEB"),
    why: "Three commands you can obey today, and twelve words to live by.",
  },

  // — COMFORT —
  {
    id: "romans-8-28",
    ref: "Romans 8:28",
    translation: "WEB",
    theme: "comfort",
    text: bible("Romans 8:28 WEB"),
    why: `It does not say 'all things are good,' but '${bible("Romans 8:28 WEB | all things work together for good")}.' Hold on to this in the dark.`,
  },
  {
    id: "romans-8-38-39",
    ref: "Romans 8:38–39",
    translation: "WEB",
    theme: "comfort",
    text: bible("Romans 8:38-39 WEB"),
    why: "Memorize this against every voice that whispers you have lost His love.",
  },
  {
    id: "john-14-27",
    ref: "John 14:27",
    translation: "WEB",
    theme: "comfort",
    text: bible("John 14:27 WEB"),
    why: "Jesus' gift in His own voice, on the night He was betrayed.",
  },

  // — WISDOM —
  {
    id: "proverbs-3-5-6",
    ref: "Proverbs 3:5–6",
    translation: "WEB",
    theme: "wisdom",
    text: bible("Proverbs 3:5-6 WEB"),
    why: "The pivot of every decision.",
  },
  {
    id: "psalm-119-105",
    ref: "Psalm 119:105",
    translation: "WEB",
    theme: "wisdom",
    text: bible("Psalm 119:105 WEB"),
    why: "It gives just enough light for the next step, and that is how God leads.",
  },
  {
    id: "2-timothy-3-16-17",
    ref: "2 Timothy 3:16–17",
    translation: "WEB",
    theme: "wisdom",
    text: bible("2 Timothy 3:16-17 WEB"),
    why: "This is why we open the whole Bible, every day.",
  },

  // — LOVE —
  {
    id: "john-13-34-35",
    ref: "John 13:34–35",
    translation: "WEB",
    theme: "love",
    text: bible("John 13:34-35 WEB"),
    why: "Love, not argument, is the badge by which the world knows we are His.",
  },
  {
    id: "1-corinthians-13-4-7",
    ref: "1 Corinthians 13:4–7",
    translation: "WEB",
    theme: "love",
    text: bible("1 Corinthians 13:4-7 WEB"),
    why: "The portrait that exposes us and re-shapes us.",
  },

  // — MISSION —
  {
    id: "1-peter-3-15",
    ref: "1 Peter 3:15",
    translation: "WEB",
    theme: "mission",
    text: bible("1 Peter 3:15 WEB"),
    why: "Ready but humble, honest but gentle: that is the shape of every faithful witness.",
  },
  {
    id: "romans-1-16",
    ref: "Romans 1:16",
    translation: "WEB",
    theme: "mission",
    text: bible("Romans 1:16 WEB"),
    why: "Memorize this against every temptation to hide what you have been given.",
  },
];

export function findVerse(id: string) {
  return memoryVerses.find((v) => v.id === id);
}

