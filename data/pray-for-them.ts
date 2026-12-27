import quotations from "@/data/quotes/data-pray-for-them.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

/** Prayers that people in Scripture prayed for other people, to pray over a name. `ask` says it in one line. */
export const PRAYERS_FOR_OTHERS: { ref: string; text: string; ask: string }[] = [
  { ref: "Ephesians 1:18", text: bible("Ephesians 1:18 | I ask … His calling"), ask: "that they would see the hope God holds out to them" },
  { ref: "Philippians 1:9–10", text: bible("Philippians 1:9-10 | And this … is best"), ask: "that their love would grow, with good judgement" },
  { ref: "Ephesians 3:16–17", text: bible("Ephesians 3:16-17 | I ask … through faith"), ask: "for strength inside, and Christ at home in them" },
  { ref: "Numbers 6:24–26", text: bible("Numbers 6:24-26 | May the … you peace"), ask: "for God’s blessing and His peace" },
  { ref: "Colossians 1:9–10", text: bible("Colossians 1:9-10 | we have … of God"), ask: "that they would know what God wants" },
  { ref: "3 John 1:2", text: bible("3 John 1:2"), ask: "for good health, in body and soul" },
  { ref: "Romans 15:13", text: bible("Romans 15:13"), ask: "for joy, peace and hope" },
  { ref: "2 Thessalonians 3:5", text: bible("2 Thessalonians 3:5"), ask: "that God would lead their heart" },
  { ref: "1 Thessalonians 5:23", text: bible("1 Thessalonians 5:23"), ask: "that God would keep them whole" },
  { ref: "Luke 22:32", text: bible("Luke 22:32 | I have … not fail"), ask: "that their faith would not fail" },
];

/** Which prayer for this person today: it moves on by one each day, and two people never share one. */
export const prayerFor = (dayOfYear: number, place: number) => PRAYERS_FOR_OTHERS[(dayOfYear + place) % PRAYERS_FOR_OTHERS.length];
