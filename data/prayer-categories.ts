// Prayer categories grounded explicitly in Scripture.
//
// Every news story surfaced on /pray/live must match at least ONE of these
// categories. If a story doesn't fall under something Scripture admonishes
// believers to pray about, we don't show it. This keeps the live feed
// focused on intercession, not the news cycle.
//
// Each category carries:
//   - matching keywords (lowercase substring match on title + description)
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
  keywords: string[];
  anchors: { ref: string; text: string }[]; // 2-3 verses
  prompts: string[]; // 3-4 prayer prompts
};

export const PRAYER_CATEGORIES: PrayerCategory[] = [
  {
    id: "persecution",
    label: "Persecuted believers",
    emoji: "🕊",
    scripture: "Hebrews 13:3",
    why: "Scripture explicitly tells us to remember the imprisoned and persecuted as though we were in chains with them.",
    keywords: [
      "christian", "church", "pastor", "priest", "missionar*",
      "persecut*", "blasphemy", "convert",
      "monastery", "monk", "nun", "cathedral",
    ],
    anchors: [
      { ref: "Hebrews 13:3", text: bible("Hebrews 13:3") },
      { ref: "Matthew 5:10–12", text: bible("Matthew 5:10-12 | Blessed are … of heaven || Rejoice and … in heaven") },
      { ref: "Acts 12:5", text: bible("Acts 12:5") },
    ],
    prompts: [
      "Pray for boldness for the believers named or implied in this story.",
      "Pray for the protection and faith of their families.",
      "Pray that the Lord would open the eyes and soften the hearts of their accusers.",
      "Pray for the global Body to feel this as our own family's pain (Heb 13:3).",
    ],
  },
  {
    id: "war",
    label: "War and conflict",
    emoji: "🕯",
    scripture: "1 Timothy 2:1–2",
    why: "Scripture asks for prayers, intercessions, and thanksgivings for kings and all in authority, so that we may lead peaceful lives.",
    keywords: [
      "war", "ceasefire", "missile", "airstrike", "drone strike",
      "soldier", "troops", "military", "battle",
      "kill", "killed", "dead", "casualties", "wounded",
      "ukraine", "gaza", "sudan", "yemen", "myanmar",
      "armed forces", "rebels", "junta", "coup",
      "hostage", "ambush", "siege", "bombing",
    ],
    anchors: [
      { ref: "1 Timothy 2:1–2", text: bible("1 Timothy 2:1-2 | I urge … and dignity") },
      { ref: "Psalm 46:9", text: bible("Psalm 46:9 | He makes … the spear") },
      { ref: "Matthew 5:9", text: bible("Matthew 5:9") },
    ],
    prompts: [
      "Pray for the Lord to make wars cease and to break the bow (Ps 46:9).",
      "Pray for wisdom and restraint for the leaders deciding on force.",
      "Pray that the soldiers on every side would meet Christ before they meet death.",
      "Pray for the families bereaved by this conflict, by name where you can.",
    ],
  },
  {
    id: "leaders",
    label: "Leaders and governments",
    emoji: "👑",
    scripture: "1 Timothy 2:1–4",
    why: "Scripture tells us to pray for kings and all in authority, because the Lord turns rulers' hearts as channels of water.",
    keywords: [
      "president", "prime minister", "premier", "chancellor",
      "parliament", "congress", "senate", "supreme court",
      "election", "vote", "elected", "polls",
      "sanction", "treaty", "summit", "diplomat",
      "scandal", "impeach*", "indict*", "trial of",
      "corruption", "bribery", "anti-corruption",
    ],
    anchors: [
      { ref: "1 Timothy 2:1–4", text: bible("1 Timothy 2:1-4 | I urge … in authority || God our Savior, who … be saved") },
      { ref: "Proverbs 21:1", text: bible("Proverbs 21:1") },
      { ref: "Daniel 2:21", text: bible("Daniel 2:21 | He changes … establishes them") },
    ],
    prompts: [
      "Pray that the Lord would turn the leader's heart toward justice (Prov 21:1).",
      "Pray for advisors of integrity around them.",
      "Pray for the salvation of those in power, because God desires it (1 Tim 2:4).",
      "Pray for citizens to walk in tranquility under just government.",
    ],
  },
  {
    id: "famine",
    label: "Hunger and daily bread",
    emoji: "🌾",
    scripture: "Matthew 6:11",
    why: "Jesus taught us to pray for daily bread, for ourselves and for every person who goes without it.",
    keywords: [
      "famine", "starv*", "malnutri*", "hunger", "food shortage", "food insecurity",
      "drought", "crop failure", "harvest fail",
      "world food program", "wfp", "humanitarian crisis",
    ],
    anchors: [
      { ref: "Matthew 6:11", text: bible("Matthew 6:11") },
      { ref: "Isaiah 58:7", text: bible("Isaiah 58:7 | Isn’t it … your home") },
      { ref: "Proverbs 22:9", text: bible("Proverbs 22:9") },
    ],
    prompts: [
      "Pray for daily bread for every family in this story, naming them in your spirit.",
      "Pray for the aid workers and the supply lines that carry food.",
      "Pray for rain on the dry land.",
      "Ask: 'Lord, is there a family I am to feed this week?'",
    ],
  },
  {
    id: "disease",
    label: "Disease and the sick",
    emoji: "🏥",
    scripture: "James 5:14–16",
    why: "Scripture asks us to call for the elders and pray over the sick, that the Lord would raise them up.",
    keywords: [
      "outbreak", "epidemic", "pandemic", "disease",
      "cholera", "malaria", "ebola", "measles", "polio",
      "hospital", "icu", "doctor", "nurse", "health worker",
      "cancer", "diagnosis", "death toll", "mortality",
    ],
    anchors: [
      { ref: "James 5:14–15", text: bible("James 5:14-15 | Is any … the church || And the … him up") },
      { ref: "Psalm 103:3", text: bible("Psalm 103:3") },
      { ref: "Matthew 9:35", text: bible("Matthew 9:35 | Jesus went … and villages || and healing … and sickness") },
    ],
    prompts: [
      "Pray for healing in Jesus' name for the sick who are named or counted in this story.",
      "Pray for endurance for the doctors and nurses caring for them.",
      "Pray for clean water, vaccines, and medicine to reach where they are needed.",
      "Pray that comfort would find those who are grieving the dead.",
    ],
  },
  {
    id: "disaster",
    label: "Natural disasters",
    emoji: "🌊",
    scripture: "Psalm 46:1",
    why: "Scripture calls God our refuge and strength, a very present help in trouble, and tells us to bring our trouble to Him.",
    keywords: [
      "earthquake", "tsunami", "hurricane", "typhoon", "cyclone", "tornado",
      "flood", "flooding", "wildfire", "bush fire",
      "landslide", "mudslide", "volcanic", "eruption",
      "storm", "blizzard", "heatwave", "drought",
      "evacuat*", "displaced by", "shelter", "rescue",
    ],
    anchors: [
      { ref: "Psalm 46:1–3", text: bible("Psalm 46:1-2") },
      { ref: "Psalm 107:29", text: bible("Psalm 107:29") },
      { ref: "Mark 4:39 (WEB)", text: bible("Mark 4:39 WEB") },
    ],
    prompts: [
      "Speak peace over the storm in Jesus' authority (Mark 4:39).",
      "Pray for wisdom, safety, and stamina for first responders and rescue teams.",
      "Pray for those trapped, displaced, or missing.",
      "Pray that the God of all comfort would draw near to the families grieving today.",
    ],
  },
  {
    id: "loss",
    label: "Sudden loss",
    emoji: "🕯",
    scripture: "Romans 12:15",
    why: "Scripture tells us to weep with those who weep. When a town loses its people in an hour, the whole Body grieves with it.",
    keywords: ["stampede", "crowd crush", "plane crash", "train crash", "ferry", "capsiz*", "building collapse", "mass shooting"],
    anchors: [
      { ref: "Romans 12:15", text: bible("Romans 12:15") },
      { ref: "Psalm 34:18", text: bible("Psalm 34:18") },
      { ref: "2 Corinthians 1:3–4", text: bible("2 Corinthians 1:3-4") },
    ],
    prompts: [
      "Pray for each family that was told today, and for those still waiting to hear.",
      "Pray for the injured, and for everyone who is treating them.",
      "Pray for those who saw it, and for the first people who ran to help.",
      "Pray that the churches nearby would open their doors and stay with the grieving.",
    ],
  },
  {
    id: "trafficking",
    label: "Children and the trafficked",
    emoji: "🛡",
    scripture: "Isaiah 1:17",
    why: "Scripture tells us to seek justice, rescue the oppressed, defend the orphan, and plead for the widow.",
    keywords: [
      "traffick*", "child labor", "child labour", "abduct*", "kidnap*",
      "missing girl", "missing boy", "missing children",
      "abus*", "exploit", "forced marriage",
      "orphan", "street children", "child soldier",
    ],
    anchors: [
      { ref: "Isaiah 1:17", text: bible("Isaiah 1:17") },
      { ref: "Psalm 10:17–18", text: bible("Psalm 10:17-18 | You have … their hearts || to vindicate … and oppressed") },
      { ref: "Matthew 19:14", text: bible("Matthew 19:14 | Let the … as these") },
    ],
    prompts: [
      "Pray for the protection, rescue, and restoration of the children in this story, naming them in your spirit.",
      "Pray for those who hunt them down, and ask the Lord to expose every dark corner.",
      "Pray for the investigators, the social workers, and the safe houses.",
      "Ask the Lord what He would have you do, as a believer near or far.",
    ],
  },
  {
    id: "refugees",
    label: "Refugees and the displaced",
    emoji: "🏕",
    scripture: "Leviticus 19:34",
    why: "Scripture commands us to treat the stranger as the native-born and to love them as ourselves.",
    keywords: [
      "refugee", "asylum",
      "migrant", "border crossing",
      "displaced", "internally displaced", "idp",
      "rohingya", "sahel", "venezuelan migrant",
      "humanitarian", "aid camp", "shelter",
    ],
    anchors: [
      { ref: "Leviticus 19:34", text: bible("Leviticus 19:34 | You must … of Egypt") },
      { ref: "Matthew 25:35", text: bible("Matthew 25:35 | I was a … took Me in") },
      { ref: "Hebrews 13:2", text: bible("Hebrews 13:2") },
    ],
    prompts: [
      "Pray for safety on the road for those fleeing.",
      "Pray for the workers in camps and at borders, that their compassion would outlast their exhaustion.",
      "Pray for the host nations to receive these sojourners well.",
      "Ask the Lord what hospitality He would have your family practice this season.",
    ],
  },
  {
    id: "gospel",
    label: "The advance of the Gospel",
    emoji: "📖",
    scripture: "2 Thessalonians 3:1",
    why: "Scripture tells us to pray that the word of the Lord may run swiftly and be glorified.",
    keywords: [
      "evangeli*", "revival", "baptism", "baptiz*",
      "bible translation", "scripture access",
      "underground church", "house church",
      "great commission", "unreached",
    ],
    anchors: [
      { ref: "2 Thessalonians 3:1 (WEB)", text: bible("2 Thessalonians 3:1 WEB") },
      { ref: "Matthew 9:38", text: bible("Matthew 9:38") },
      { ref: "Ephesians 6:19", text: bible("Ephesians 6:19") },
    ],
    prompts: [
      "Pray for laborers into this harvest field (Matt 9:38).",
      "Pray for boldness and protection for those carrying the Gospel where it is costly.",
      "Pray for fresh Bible translation and Scripture access where the Word is scarce.",
      "Pray that the Word of the Lord would run swiftly here and be glorified.",
    ],
  },
  {
    id: "israel",
    label: "The peace of Jerusalem",
    emoji: "🕎",
    scripture: "Psalm 122:6",
    why: "Scripture commands us to pray for the peace of Jerusalem, that those who love her may prosper.",
    keywords: [
      "jerusalem", "israel", "israeli", "tel aviv",
      "gaza", "palestin*", "west bank", "ramallah",
      "hamas", "hezbollah", "netanyahu",
      "two-state", "messianic",
    ],
    anchors: [
      { ref: "Psalm 122:6", text: bible("Psalm 122:6") },
      { ref: "Romans 10:1 (WEB)", text: bible("Romans 10:1 WEB") },
      { ref: "Ephesians 2:14", text: bible("Ephesians 2:14") },
    ],
    prompts: [
      "Pray for the peace of Jerusalem (Ps 122:6), including the Palestinian families on both sides of every wall.",
      "Pray for Messianic Jewish believers in the Land and Arab Christian believers in Gaza, Bethlehem, and the West Bank.",
      "Pray for an end to the war and for what comes after it.",
      "Pray Romans 10:1: 'that they may be saved.'",
    ],
  },
];

export function categoryById(id: string): PrayerCategory | undefined {
  return PRAYER_CATEGORIES.find((c) => c.id === id);
}
