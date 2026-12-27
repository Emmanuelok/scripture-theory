// ─── Marriage and Parenting daily prayer rhythms ──────────────

import quotations from "@/data/quotes/data-marriage-parenting.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

// These are not "advice columns" — they are short, biblical prayer
// rhythms for spouses and parents. One small thing a day.

export type DayPrayer = {
  weekday: string;
  focus: string;
  scripture: { ref: string; text: string };
  prayer: string;
};

export const marriageWeek: DayPrayer[] = [
  {
    weekday: "Monday",
    focus: "Christ at the center",
    scripture: { ref: "Ephesians 5:32", text: bible("Ephesians 5:32") },
    prayer: "Father, our marriage is a picture of Your Son and His Bride. Save us from making it about us. Center us on Christ today.",
  },
  {
    weekday: "Tuesday",
    focus: "Words that build",
    scripture: { ref: "Ephesians 4:29", text: bible("Ephesians 4:29 | Let no … for building") },
    prayer: "Lord, guard our mouths today. Let nothing we say to each other tear down. Help us speak life.",
  },
  {
    weekday: "Wednesday",
    focus: "Repent quickly",
    scripture: { ref: "Ephesians 4:26-27", text: bible("Ephesians 4:26-27 | Do not … a foothold") },
    prayer: "Father, where there is unrepented hurt between us, give us courage to confess and forgive today, before nightfall.",
  },
  {
    weekday: "Thursday",
    focus: "Honor and serve",
    scripture: { ref: "Ephesians 5:21", text: bible("Ephesians 5:21") },
    prayer: "Lord Jesus, You washed feet. Teach us to outserve each other today, with joy and without scorekeeping.",
  },
  {
    weekday: "Friday",
    focus: "Joy and play",
    scripture: { ref: "Proverbs 5:18", text: bible("Proverbs 5:18 | ^may you … your youth") },
    prayer: "Father, give us laughter, simple meals, and undivided attention today. Restore the friendship under the marriage.",
  },
  {
    weekday: "Saturday",
    focus: "Sabbath together",
    scripture: { ref: "Genesis 2:24", text: bible("Genesis 2:24") },
    prayer: "Lord of the Sabbath, let us rest together today. Bring our bodies, hearts, and minds back to one another.",
  },
  {
    weekday: "Sunday",
    focus: "Worship together",
    scripture: { ref: "Joshua 24:15", text: bible("Joshua 24:15 | As for … the LORD") },
    prayer: "Father, take us into Your house today as one. Renew our covenant before You and Your people.",
  },
];

export const parentingWeek: DayPrayer[] = [
  {
    weekday: "Monday",
    focus: "Their hearts",
    scripture: { ref: "Proverbs 4:23", text: bible("Proverbs 4:23") },
    prayer: "Father, You see the heart of each of my children. Guard their hearts today from what we cannot see. Draw them to Yourself.",
  },
  {
    weekday: "Tuesday",
    focus: "My example",
    scripture: { ref: "Deuteronomy 6:6-7", text: bible("Deuteronomy 6:6-7 | These words … your children") },
    prayer: "Lord, my children learn You first by watching me. Make me a witness today in my patience, my repentance, and my prayer.",
  },
  {
    weekday: "Wednesday",
    focus: "Their friends and influences",
    scripture: { ref: "1 Corinthians 15:33", text: bible("1 Corinthians 15:33") },
    prayer: "Father, give my children friends who love You. Protect them from the influences I cannot see. Let our home be a haven of truth.",
  },
  {
    weekday: "Thursday",
    focus: "Their salvation",
    scripture: { ref: "Acts 16:31", text: bible("Acts 16:31 | Believe in … your household") },
    prayer: "Lord Jesus, save my children. Not just protect them — save them. Make each of them Yours from a young age and forever.",
  },
  {
    weekday: "Friday",
    focus: "My weariness",
    scripture: { ref: "Matthew 11:28", text: bible("Matthew 11:28") },
    prayer: "Father, parenting is more than I can carry today. Give me Your patience and Your joy. Forgive my harsh words. Renew me.",
  },
  {
    weekday: "Saturday",
    focus: "Their calling",
    scripture: { ref: "Jeremiah 29:11", text: bible("Jeremiah 29:11 | For I know … harm you") },
    prayer: "Lord, You have a calling for each of my children. Help me steward them rather than own them. Open the doors they are meant to walk through.",
  },
  {
    weekday: "Sunday",
    focus: "Faith handed on",
    scripture: { ref: "Psalm 78:4", text: bible("Psalm 78:4 | We will … the LORD") },
    prayer: "Father, by Your grace let this family be the generation that did not stop the story. Hand the faith on through us. Through Jesus, amen.",
  },
];

export const marriageIntentions = [
  "I will not let the sun go down on my anger toward my spouse.",
  "I will pray for my spouse by name every day.",
  "I will speak words that build up, not tear down.",
  "I will not compare my marriage to other people's, online or in person.",
  "I will protect our intimacy from intruders such as pornography, emotional affairs, and secrets.",
  "I will keep short accounts, confessing and forgiving as often as it takes.",
  "I will lead, serve, and lay down my life, even when I don't feel like it.",
  "I will tell my spouse what I love about them, out loud, every week.",
];

export const parentingIntentions = [
  "I will pray for each of my children by name every day.",
  "I will apologize to my children when I am wrong.",
  "I will spend time, not just money, with them this week.",
  "I will read or speak Scripture with my children at least three times this week.",
  "I will guard my own example more than I monitor theirs.",
  "I will let the Spirit, not my anger, discipline them.",
  "I will look each child in the eyes today and tell them I love them.",
  "I will receive my children as gifts, not as projects.",
];
