import quotations from "@/data/quotes/data-sayings.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

/* Sayings many people believe are in the Bible, and what the Bible does say.
   Where a saying comes from was checked on Dec 27, 2026: "God helps those" and "mysterious ways" (Wikipedia, with their
   sources), "cleanliness" and "spare the rod" (wordhistories.net, from the first printings), "love the sinner" (catholic.com:
   Augustine, Letter 211), "this too shall pass" (Wikipedia). Where we do not know, we do not say. */

export type Saying = { id: string; say: string; /** other ways people put it */ also?: string[]; /** words that make it the real verse after all */ unless?: RegExp; /** "no": not there. "close": there, in other words */ is: "no" | "close"; about: string; ref: string; words: string };

export const SAYINGS: Saying[] = [
  { id: "helps-themselves", say: "God helps those who help themselves", also: ["heaven helps those who help themselves"], is: "no", about: "The idea is from ancient Greece. Algernon Sidney wrote it in these words in 1698, and Benjamin Franklin printed it in 1736. The Bible says that Christ helped people who could not help themselves.", ref: "Romans 5:6", words: bible("Romans 5:6") },
  { id: "root-of-evil", say: "Money is the root of all evil", unless: /love of money/i, is: "close", about: "One word is missing. The Bible speaks of the love of money.", ref: "1 Timothy 6:10", words: bible("1 Timothy 6:10") },
  { id: "cleanliness", say: "Cleanliness is next to godliness", is: "no", about: "People were already saying this in the 1770s, and John Wesley used it. The Bible says that God looks at the heart.", ref: "1 Samuel 16:7", words: bible("1 Samuel 16:7") },
  { id: "handle", say: "God will never give you more than you can handle", also: ["God does not give us more than we can bear", "God won't give you more than you can take"], is: "no", about: "The Bible says something near to this about temptation. About trouble it says that Paul had more than he could bear, and learned to rely on God.", ref: "2 Corinthians 1:8-9", words: bible("2 Corinthians 1:8-9") },
  { id: "mysterious", say: "God works in mysterious ways", also: ["The Lord moves in mysterious ways", "God moves in a mysterious way"], is: "no", about: "This comes from a hymn by William Cowper, first printed in 1774.", ref: "Isaiah 55:8", words: bible("Isaiah 55:8") },
  { id: "reason", say: "Everything happens for a reason", is: "no", about: "The Bible does not say this. It says that God works for the good of those who love Him, in everything.", ref: "Romans 8:28", words: bible("Romans 8:28") },
  { id: "pass", say: "This too shall pass", also: ["this too will pass"], is: "no", about: "This is an old Persian saying.", ref: "2 Corinthians 4:18", words: bible("2 Corinthians 4:18") },
  { id: "rod", say: "Spare the rod and spoil the child", is: "close", about: "These words are from Hudibras, a poem by Samuel Butler, printed in 1664. A proverb in the Bible is close to it.", ref: "Proverbs 13:24", words: bible("Proverbs 13:24") },
  { id: "lion-lamb", say: "The lion will lie down with the lamb", also: ["the lion and the lamb lie down together"], unless: /wolf|calf/i, is: "close", about: "In the Bible it is the wolf that lives with the lamb. The lion is in the same verse, beside the calf.", ref: "Isaiah 11:6", words: bible("Isaiah 11:6") },
  { id: "sinner", say: "Love the sinner, hate the sin", also: ["hate the sin not the sinner"], is: "no", about: "Augustine wrote words close to these in a letter, about the year 424.", ref: "Romans 5:8", words: bible("Romans 5:8") },
  { id: "heart", say: "Follow your heart", also: ["trust your heart", "listen to your heart"], is: "no", about: "The Bible warns that the heart can deceive us.", ref: "Jeremiah 17:9", words: bible("Jeremiah 17:9") },
  { id: "own-self", say: "To thine own self be true", also: ["be true to yourself"], is: "no", about: "This is from Hamlet, a play by William Shakespeare.", ref: "Proverbs 3:5", words: bible("Proverbs 3:5") },
  { id: "pride", say: "Pride comes before a fall", also: ["pride goes before a fall"], unless: /destruction|haughty/i, is: "close", about: "The proverb is a little longer.", ref: "Proverbs 16:18", words: bible("Proverbs 16:18") },
  { id: "door", say: "When God closes a door, He opens a window", also: ["when one door closes God opens another"], is: "no", about: "The Bible does speak of a door that God opens.", ref: "Revelation 3:8", words: bible("Revelation 3:8") },
  { id: "soldiers", say: "God gives His hardest battles to His strongest soldiers", also: ["God gives his toughest battles to his strongest soldiers"], is: "no", about: "The Bible says that God’s power is seen in weak people.", ref: "2 Corinthians 12:9", words: bible("2 Corinthians 12:9") },
  { id: "idle", say: "Idle hands are the devil’s workshop", also: ["the devil makes work for idle hands", "an idle mind is the devil's workshop"], is: "no", about: "This is an old proverb. Paul does write about people who do no work.", ref: "2 Thessalonians 3:11", words: bible("2 Thessalonians 3:11") },
  { id: "not-of", say: "Be in the world but not of the world", also: ["in the world not of it"], is: "close", about: "It is not written in one line. JESUS prays about it for His disciples.", ref: "John 17:15-16", words: bible("John 17:15-16") },
  { id: "wise-men", say: "There were three wise men", also: ["three kings visited Jesus"], is: "close", about: "The Bible does not say how many there were. It names three gifts.", ref: "Matthew 2:11", words: bible("Matthew 2:11") },
  { id: "apple", say: "Eve ate an apple", also: ["Adam and Eve ate an apple", "the apple in the garden of Eden"], is: "close", about: "The Bible says that it was fruit. It does not say which fruit.", ref: "Genesis 3:6", words: bible("Genesis 3:6") },
  { id: "whale", say: "Jonah was swallowed by a whale", also: ["Jonah and the whale"], is: "close", about: "The Bible says that it was a great fish.", ref: "Jonah 1:17", words: bible("Jonah 1:17") },
  { id: "december", say: "JESUS was born on December 25", also: ["Jesus was born on Christmas day"], is: "no", about: "The Bible does not give the day. It tells us where He was born, and that there was no room.", ref: "Luke 2:7", words: bible("Luke 2:7") },
  { id: "angels", say: "People become angels when they die", also: ["heaven has gained another angel", "God needed another angel"], is: "no", about: "The Bible does not say this. It says that those who belong to JESUS will be with Him always.", ref: "1 Thessalonians 4:17", words: bible("1 Thessalonians 4:17") },
  { id: "carried", say: "It was then that I carried you", also: ["footprints in the sand", "when you saw only one set of footprints"], is: "no", about: "This is from a modern poem about footprints. The Bible does say that God carried His people.", ref: "Isaiah 46:4", words: bible("Isaiah 46:4") },
  { id: "judge", say: "Only God can judge me", is: "no", about: "The Bible does not have these words. It says that each of us will answer to God.", ref: "Romans 14:12", words: bible("Romans 14:12") },
  { id: "charity", say: "Charity begins at home", is: "no", about: "Paul does write that people must care for their own family.", ref: "1 Timothy 5:8", words: bible("1 Timothy 5:8") },
  { id: "moderation", say: "Moderation in all things", also: ["everything in moderation"], is: "no", about: "The Bible speaks of self-control as fruit of the Spirit.", ref: "Galatians 5:22-23", words: bible("Galatians 5:22-23") },
];
