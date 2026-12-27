// Prayer categories grounded explicitly in Scripture.
//
// Every news story surfaced on /pray/live must match at least ONE of these
// categories. If a story doesn't fall under something Scripture admonishes
// believers to pray about, we don't show it. This keeps the live feed
// focused on intercession, not the news cycle.
//
// Each category carries:
//   - the Bible passages that ground the prayer
//   - a few concrete prayer prompts a believer can pray right now
//
// Categories are checked in order; the first match wins (so more specific
// categories should come first).

import quotations from "@/data/quotes/data-prayer-categories.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export type PrayerCategory = {
  id: string;
  label: string;
  emoji: string;
  scripture: string; // headline reference
  why: string; // 1-line explanation of why Scripture calls us to pray here
  anchors: { ref: string; text: string }[]; // 2-3 verses
  prompts: string[]; // 3-4 prayer prompts
};

export const PRAYER_CATEGORIES: PrayerCategory[] = [
  {
    id: "persecution",
    label: "Persecuted believers",
    emoji: "🕊",
    scripture: "Hebrews 13:3",
    why: "The Bible tells us to remember Christians who are mistreated, as if it were happening to us.",
    anchors: [
      { ref: "Hebrews 13:3", text: bible("Hebrews 13:3") },
      { ref: "Matthew 5:10–12", text: bible("Matthew 5:10-12 | Blessed are … of heaven || Rejoice and … in heaven") },
      { ref: "Acts 12:5", text: bible("Acts 12:5") },
    ],
    prompts: [
      "Pray that they will be brave and strong.",
      "Pray for the safety of their families.",
      "Pray that the people who hurt them will come to know Jesus.",
      "Pray that Christians everywhere will remember them.",
    ],
  },
  {
    id: "war",
    label: "War and conflict",
    emoji: "🕯",
    scripture: "1 Timothy 2:1–2",
    why: "The Bible tells us to pray for leaders, so that people can live in peace.",
    anchors: [
      { ref: "1 Timothy 2:1–2", text: bible("1 Timothy 2:1-2 | I urge … and dignity") },
      { ref: "Psalm 46:9", text: bible("Psalm 46:9 | He makes … the spear") },
      { ref: "Matthew 5:9", text: bible("Matthew 5:9") },
    ],
    prompts: [
      "Pray that the fighting will stop.",
      "Pray that the leaders will choose peace.",
      "Pray for everyone who lives there.",
      "Pray for the families who have lost someone.",
    ],
  },
  {
    id: "leaders",
    label: "Leaders and governments",
    emoji: "👑",
    scripture: "1 Timothy 2:1–4",
    why: "The Bible tells us to pray for leaders, so that people can live in peace.",
    anchors: [
      { ref: "1 Timothy 2:1–4", text: bible("1 Timothy 2:1-4 | I urge … in authority || God our Savior, who … be saved") },
      { ref: "Proverbs 21:1", text: bible("Proverbs 21:1") },
      { ref: "Daniel 2:21", text: bible("Daniel 2:21 | He changes … establishes them") },
    ],
    prompts: [
      "Pray that the leaders will be honest and fair.",
      "Pray that they will have good advisers.",
      "Pray that they will come to know Jesus.",
      "Pray that the people will live in peace.",
    ],
  },
  {
    id: "famine",
    label: "Hunger and daily bread",
    emoji: "🌾",
    scripture: "Matthew 6:11",
    why: "Jesus taught us to pray for our daily bread.",
    anchors: [
      { ref: "Matthew 6:11", text: bible("Matthew 6:11") },
      { ref: "Isaiah 58:7", text: bible("Isaiah 58:7 | Isn’t it … your home") },
      { ref: "Proverbs 22:9", text: bible("Proverbs 22:9") },
    ],
    prompts: [
      "Pray for food for every family there.",
      "Pray for the aid workers and the lorries that bring the food.",
      "Pray for rain and a good harvest.",
      "Ask God how you can help.",
    ],
  },
  {
    id: "disease",
    label: "Disease and the sick",
    emoji: "🏥",
    scripture: "James 5:14–16",
    why: "The Bible tells us to pray for people who are sick.",
    anchors: [
      { ref: "James 5:14–15", text: bible("James 5:14-15 | Is any … the church || And the … him up") },
      { ref: "Psalm 103:3", text: bible("Psalm 103:3") },
      { ref: "Matthew 9:35", text: bible("Matthew 9:35 | Jesus went … and villages || and healing … and sickness") },
    ],
    prompts: [
      "Pray for the people who are sick.",
      "Pray for the doctors and nurses.",
      "Pray for clean water and medicine.",
      "Pray for the families of those who died.",
    ],
  },
  {
    id: "disaster",
    label: "Natural disasters",
    emoji: "🌊",
    scripture: "Psalm 46:1",
    why: "The Bible says that God is our refuge and strength.",
    anchors: [
      { ref: "Psalm 46:1–3", text: bible("Psalm 46:1-2") },
      { ref: "Psalm 107:29", text: bible("Psalm 107:29") },
      { ref: "Mark 4:39 (WEB)", text: bible("Mark 4:39 WEB") },
    ],
    prompts: [
      "Pray for people who are missing or trapped.",
      "Pray for the rescue teams.",
      "Pray for people who have lost their homes.",
      "Pray for the families of those who died.",
    ],
  },
  {
    id: "loss",
    label: "Sudden loss",
    emoji: "🕯",
    scripture: "Romans 12:15",
    why: "The Bible tells us to weep with those who weep.",
    anchors: [
      { ref: "Romans 12:15", text: bible("Romans 12:15") },
      { ref: "Psalm 34:18", text: bible("Psalm 34:18") },
      { ref: "2 Corinthians 1:3–4", text: bible("2 Corinthians 1:3-4") },
    ],
    prompts: [
      "Pray for the families who lost someone.",
      "Pray for the injured and for the people treating them.",
      "Pray for those who saw it happen.",
      "Pray that the churches nearby will help and comfort people.",
    ],
  },
  {
    id: "trafficking",
    label: "Children and the trafficked",
    emoji: "🛡",
    scripture: "Isaiah 1:17",
    why: "The Bible tells us to defend people who are mistreated.",
    anchors: [
      { ref: "Isaiah 1:17", text: bible("Isaiah 1:17") },
      { ref: "Psalm 10:17–18", text: bible("Psalm 10:17-18 | You have … their hearts || to vindicate … and oppressed") },
      { ref: "Matthew 19:14", text: bible("Matthew 19:14 | Let the … as these") },
    ],
    prompts: [
      "Pray that the children and women will be found and kept safe.",
      "Pray for the police and the social workers.",
      "Pray for the homes that care for them.",
      "Ask God how you can help.",
    ],
  },
  {
    id: "refugees",
    label: "Refugees and the displaced",
    emoji: "🏕",
    scripture: "Leviticus 19:34",
    why: "The Bible tells us to love the foreigner as ourselves.",
    anchors: [
      { ref: "Leviticus 19:34", text: bible("Leviticus 19:34 | You must … of Egypt") },
      { ref: "Matthew 25:35", text: bible("Matthew 25:35 | I was a … took Me in") },
      { ref: "Hebrews 13:2", text: bible("Hebrews 13:2") },
    ],
    prompts: [
      "Pray that they will reach a safe place.",
      "Pray for food, shelter and medicine.",
      "Pray that they will be treated with kindness.",
      "Ask God how your church can welcome people.",
    ],
  },
  {
    id: "gospel",
    label: "The advance of the Gospel",
    emoji: "📖",
    scripture: "2 Thessalonians 3:1",
    why: "The Bible tells us to pray that God's word will spread.",
    anchors: [
      { ref: "2 Thessalonians 3:1 (WEB)", text: bible("2 Thessalonians 3:1 WEB") },
      { ref: "Matthew 9:38", text: bible("Matthew 9:38") },
      { ref: "Ephesians 6:19", text: bible("Ephesians 6:19") },
    ],
    prompts: [
      "Pray that more people will hear about Jesus.",
      "Pray for the safety of the people who tell them.",
      "Pray that people will have the Bible in their own language.",
      "Pray for more workers.",
    ],
  },
  {
    id: "israel",
    label: "The peace of Jerusalem",
    emoji: "🕎",
    scripture: "Psalm 122:6",
    why: "The Bible tells us to pray for the peace of Jerusalem.",
    anchors: [
      { ref: "Psalm 122:6", text: bible("Psalm 122:6") },
      { ref: "Romans 10:1 (WEB)", text: bible("Romans 10:1 WEB") },
      { ref: "Ephesians 2:14", text: bible("Ephesians 2:14") },
    ],
    prompts: [
      "Pray for the safety of Israeli families.",
      "Pray for the safety of Palestinian families.",
      "Pray for the Christians there, both Arab and Jewish.",
      "Pray for an end to the violence.",
    ],
  },
];

export function categoryById(id: string): PrayerCategory | undefined {
  return PRAYER_CATEGORIES.find((c) => c.id === id);
}
