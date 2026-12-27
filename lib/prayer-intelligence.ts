/* ──────────────────────────────────────────────────────────────────
   Sub-topic intelligence for prayer stories.

   Each PRAYER_CATEGORIES entry now has a *general* anchor set
   (always available, broad). On top of that, each category gets a
   set of sub-topics — a finer reading of the actual story — with
   their own specific anchor scriptures and prayer points.

   The matcher reads the title + description and picks the FIRST
   sub-topic whose words fire (so order = priority, most specific
   first). When a sub-topic fires we use its scriptures and prompts;
   when nothing fires we fall back to the category's general set.

   No AI — pure word-boundary regex over an editorial table. But the
   table is wide enough that an airstrike, a peace talks story, a
   refugee story, a bereaved family, and a leaders-decide story all
   get verses that fit them, not the same 1 Timothy 2:1-2 over and
   over.
────────────────────────────────────────────────────────────────── */

import type { PrayerCategory } from "@/data/prayer-categories";
import quotations from "@/data/quotes/lib-prayer-intelligence.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export type SubTopic = {
  id: string;
  /** Triggers — whole-word regex. */
  match: RegExp;
  /** Words that rule it out, whatever else fires. */
  unless?: RegExp;
  /** A line explaining WHY this scripture fits THIS situation. */
  why: string;
  anchors: { ref: string; text: string }[];
  prompts: string[];
};

/**
 * Build a whole-word matcher. Each `word`:
 *   - May contain spaces (phrasal trigger).
 *   - Trailing `*` becomes a wide stem: "persecut*" → "persecut\w*".
 *   - Embedded `*` in any token (e.g. "missionar* killed") becomes a
 *     stem on that token only.
 *   - Otherwise we add lenient inflection tolerance covering plurals,
 *     past tense, gerund: \b(s|es|ed|d|ing|ies)?
 */
function re(words: string[]): RegExp {
  const esc = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const stemToken = (tok: string) =>
    tok.includes("*") ? `${esc(tok.replace(/\*/g, ""))}\\w*` : null;

  const parts = words.map((w) => {
    // Multi-word phrase: apply stem handling per token, only the LAST
    // token gets inflection tolerance (the head of the phrase).
    if (w.includes(" ")) {
      const toks = w.split(/\s+/);
      const lastIdx = toks.length - 1;
      return toks
        .map((t, i) => {
          const stem = stemToken(t);
          if (stem) return stem;
          return i === lastIdx ? `${esc(t)}(?:s|es|ed|d|ing|ies)?` : esc(t);
        })
        .join("\\s+");
    }
    // Single token
    const stem = stemToken(w);
    return stem ? stem : `${esc(w)}(?:s|es|ed|d|ing|ies)?`;
  });
  return new RegExp(`\\b(?:${parts.join("|")})\\b`, "i");
}

/* ── WAR & CONFLICT ─────────────────────────────────────────────── */
const SUB_WAR: SubTopic[] = [
  {
    id: "war-ceasefire",
    match: re(["ceasefire", "peace talk", "truce", "negotiation", "armistice", "diplomatic resolution"]),
    why: "Jesus calls people who make peace blessed.",
    anchors: [
      { ref: "Matthew 5:9", text: bible("Matthew 5:9") },
      { ref: "Isaiah 2:4", text: bible("Isaiah 2:4 | They will … for war") },
      { ref: "Psalm 46:9", text: bible("Psalm 46:9 | He makes … the spear") },
    ],
    prompts: [
      "Pray that both sides will be honest and patient in the talks.",
      "Pray for the people who are working for peace.",
      "Pray that the fighting will stop and not start again.",
      "Pray for the families who have already lost someone.",
    ],
  },
  {
    id: "war-tension",
    match: re(["airspace", "aggressor", "not to attack", "threatens to attack", "military exercise", "military build-up", "military buildup", "military activity", "tension", "assassination fears", "flexes"]),
    unless: /\b(?:kill\w*|dead|deaths|wounded|air ?strikes?|shelling)\b/i,
    why: "The Bible tells us to pray for leaders, so that people can live in peace.",
    anchors: [
      { ref: "1 Timothy 2:1–2", text: bible("1 Timothy 2:1-2 | I urge … and dignity") },
      { ref: "Psalm 46:9", text: bible("Psalm 46:9 | He makes … the spear") },
    ],
    prompts: [
      "Pray that this will not become a war.",
      "Pray that the leaders on every side will be calm and wise.",
      "Pray for people who live near the border.",
      "Pray for the people who are trying to settle it by talking.",
    ],
  },
  {
    id: "war-airstrike",
    match: re(["airstrike", "missile strike", "bombing", "shelling", "drone strike", "bombard*"]),
    why: "God is close to people who are hurt and afraid.",
    anchors: [
      { ref: "Psalm 34:18", text: bible("Psalm 34:18") },
      { ref: "Psalm 10:17–18", text: bible("Psalm 10:17-18 | You have … and oppressed") },
      { ref: "Psalm 91:4", text: bible("Psalm 91:4 | He will … find refuge") },
    ],
    prompts: [
      "Pray for people who are trapped, and for those who are looking for them.",
      "Pray for the doctors, nurses and ambulance crews.",
      "Pray for children who are frightened.",
      "Pray that the attacks will stop.",
    ],
  },
  {
    id: "war-casualties",
    match: re(["killed", "dead", "casualties", "wounded", "death toll", "bereaved", "mass grave"]),
    why: "God is close to people who grieve.",
    anchors: [
      { ref: "Psalm 34:18", text: bible("Psalm 34:18") },
      { ref: "Revelation 21:4", text: bible("Revelation 21:4 | He will … or pain") },
      { ref: "John 11:35", text: "Jesus wept." },
    ],
    prompts: [
      "Pray for the families who lost someone.",
      "Pray for the injured and for the people treating them.",
      "Pray for those who saw it happen.",
      "Pray that the killing will stop.",
    ],
  },
  {
    id: "war-hostage",
    match: re(["hostage", "kidnap*", "abduct*", "captive*", "abducted"]),
    why: "The Bible tells us to remember people who are held captive.",
    anchors: [
      { ref: "Hebrews 13:3", text: bible("Hebrews 13:3") },
      { ref: "Isaiah 61:1", text: bible("Isaiah 61:1 | LORD has anointed || to proclaim … the prisoners") },
      { ref: "Acts 12:5", text: bible("Acts 12:5") },
    ],
    prompts: [
      "Pray that the captives will be safe and will come home soon.",
      "Pray that they will know God is with them.",
      "Pray for their families who are waiting for news.",
      "Pray that the people holding them will let them go.",
    ],
  },
  {
    id: "war-soldiers",
    match: re(["soldier", "troops", "army", "marines", "battalion", "frontline", "trench"]),
    why: "Many soldiers are young, and all of them are loved by God.",
    anchors: [
      { ref: "Psalm 18:2", text: bible("Psalm 18:2 | The LORD … take refuge") },
      { ref: "Romans 14:8", text: bible("Romans 14:8") },
      { ref: "Luke 7:9", text: bible("Luke 7:9 | I tell … great faith") },
    ],
    prompts: [
      "Pray for the soldiers on every side. Pray that they will come to know Jesus.",
      "Pray that they will show mercy.",
      "Pray for their families at home.",
      "Pray for the chaplains who serve them.",
    ],
  },
  {
    id: "war-civilians",
    match: re(["civilian", "refugee", "displaced", "evacuat*", "shelter", "humanitarian corridor"]),
    why: "The Bible says that God protects the stranger, the orphan and the widow.",
    anchors: [
      { ref: "Psalm 146:9", text: bible("Psalm 146:9 | The LORD … the widow") },
      { ref: "Isaiah 25:4", text: bible("Isaiah 25:4 | For You … the heat") },
      { ref: "Matthew 25:35", text: bible("Matthew 25:35 | I was a … took Me in") },
    ],
    prompts: [
      "Pray that people who are fleeing will reach a safe place.",
      "Pray for the aid workers who bring food and medicine.",
      "Pray for the churches that take people in.",
      "Pray for the children.",
    ],
  },
  {
    id: "war-coup",
    match: re(["coup", "junta", "military takeover", "overthrow", "putsch"]),
    why: "The Bible says that God can remove a ruler and raise up another.",
    anchors: [
      { ref: "Daniel 2:21", text: bible("Daniel 2:21 | He changes … establishes them") },
      { ref: "Proverbs 21:1", text: bible("Proverbs 21:1") },
      { ref: "Romans 13:1", text: bible("Romans 13:1 | Everyone must … from God") },
    ],
    prompts: [
      "Pray that nobody else will be killed.",
      "Pray for a government that is fair to the people.",
      "Pray that the churches will be wise and brave.",
      "Pray for judges and reporters who tell the truth.",
    ],
  },
];

/* ── PERSECUTION ────────────────────────────────────────────────── */
const SUB_PERSECUTION: SubTopic[] = [
  {
    id: "persec-arrest",
    match: re(["arrest", "detain*", "jailed", "prison", "imprison*", "custody", "convicted of blasphemy"]),
    why: "The Bible tells us to remember people in prison as if we were there with them.",
    anchors: [
      { ref: "Hebrews 13:3", text: bible("Hebrews 13:3") },
      { ref: "Acts 12:5", text: bible("Acts 12:5") },
      { ref: "Acts 16:25", text: bible("Acts 16:25") },
    ],
    prompts: [
      "Pray that they will be released.",
      "Pray that God will give them strength and peace in prison.",
      "Pray for their families, who may have lost their income.",
      "Pray that the guards will come to know Jesus.",
    ],
  },
  {
    id: "persec-church-attack",
    match: re(["church attack", "church bombing", "cathedral attack", "monastery attack", "burned the church", "church arson", "church demolish*", "church destroyed", "churches destroyed", "church* burned", "church* closed", "attack on church", "attack on a church", "desecrat*", "cross torn"]),
    why: "Jesus promised that nothing will defeat His Church.",
    anchors: [
      { ref: "Matthew 16:18", text: bible("Matthew 16:18") },
      { ref: "Acts 4:29", text: bible("Acts 4:29") },
    ],
    prompts: [
      "Pray for everyone who was hurt or lost someone.",
      "Pray for the pastor and the leaders.",
      "Pray that the church will have a safe place to meet.",
      "Pray that the people who did this will turn to Jesus, as Paul did.",
    ],
  },
  {
    id: "persec-attack",
    match: re(["attack*", "assault*", "beaten", "slash*", "stab*", "injur*", "broken leg", "hospitalized", "hospitalised", "knife", "threat*", "flee", "fled", "vandal*"]),
    why: "The Bible tells us to remember Christians who are mistreated.",
    anchors: [
      { ref: "Hebrews 13:3", text: bible("Hebrews 13:3") },
      { ref: "Matthew 5:44", text: bible("Matthew 5:44") },
    ],
    prompts: [
      "Pray that they will heal, and will not be attacked again.",
      "Pray for their safety and for their families.",
      "Pray that their faith will stay strong.",
      "Pray that the people who attacked them will turn to Jesus.",
    ],
  },
  {
    id: "persec-blasphemy-law",
    match: re(["blasphemy law", "anti-conversion law", "conversion ban", "apostasy law", "forced conversion"]),
    why: "When people told the apostles to stop preaching, they said that they must obey God.",
    anchors: [
      { ref: "Acts 5:29", text: bible("Acts 5:29 | We must … than men") },
      { ref: "2 Thessalonians 3:1", text: bible("2 Thessalonians 3:1 | ^pray for … with you") },
      { ref: "Matthew 5:10–12", text: bible("Matthew 5:10") },
    ],
    prompts: [
      "Pray for Christians who can be punished for their faith.",
      "Pray that lawmakers will change the law.",
      "Pray that Christians there will be wise and brave.",
      "Pray that people will still be able to hear the Gospel.",
    ],
  },
  {
    id: "persec-pastor",
    match: re(["pastor killed", "priest killed", "bishop killed", "missionar* killed", "martyr*"]),
    why: "Jesus is the good shepherd, and He cares for His people when their pastor is gone.",
    anchors: [
      { ref: "John 10:11", text: bible("John 10:11") },
      { ref: "Revelation 6:9–10", text: bible("Revelation 6:9-10 | I saw under … had upheld || How long") },
      { ref: "Philippians 1:21", text: bible("Philippians 1:21") },
    ],
    prompts: [
      "Pray for the family.",
      "Pray for the church that has lost its pastor.",
      "Pray that God will send others to serve there.",
      "Pray that the people who did this will turn to Jesus.",
    ],
  },
];

/* ── LEADERS & GOVERNMENTS ──────────────────────────────────────── */
const SUB_LEADERS: SubTopic[] = [
  {
    id: "leaders-election",
    match: re(["election", "voted", "votes", "ballot", "primary", "campaign", "polling", "elected"]),
    why: "The Bible tells us to pray for the people who govern us.",
    anchors: [
      { ref: "Proverbs 21:1", text: bible("Proverbs 21:1") },
      { ref: "Daniel 2:21", text: bible("Daniel 2:21 | He changes … establishes them") },
      { ref: "Proverbs 14:34", text: bible("Proverbs 14:34") },
    ],
    prompts: [
      "Pray that the voting and the counting will be honest.",
      "Pray that there will be no violence.",
      "Pray that the winner will be fair to everyone.",
      "Pray that people who disagree will live together in peace.",
    ],
  },
  {
    id: "leaders-corruption",
    match: re(["corruption", "bribery", "scandal", "indict*", "impeach*", "money laundering", "fraud"]),
    why: "The Bible says that hidden things will be brought into the light.",
    anchors: [
      { ref: "Proverbs 28:13", text: bible("Proverbs 28:13") },
      { ref: "Isaiah 1:23", text: bible("Isaiah 1:23 | Your rulers … after rewards") },
      { ref: "Luke 8:17", text: bible("Luke 8:17") },
    ],
    prompts: [
      "Pray for the people who are looking into it. Pray that they will be safe and honest.",
      "Pray that the judges will be fair.",
      "Pray that the people who did wrong will admit it and change.",
      "Pray for everyone who was robbed.",
    ],
  },
  {
    id: "leaders-sanctions",
    match: re(["sanction", "tariff", "trade war", "embargo", "trade dispute"]),
    why: "The Bible warns us not to rob the poor.",
    anchors: [
      { ref: "Proverbs 22:22–23", text: bible("Proverbs 22:22-23") },
      { ref: "Amos 5:24", text: bible("Amos 5:24") },
      { ref: "1 Timothy 2:1–2", text: bible("1 Timothy 2:1-2 | I urge … in authority") },
    ],
    prompts: [
      "Pray for families who cannot pay for food.",
      "Pray that the two sides will find an agreement.",
      "Pray for the churches in both countries.",
    ],
  },
  {
    id: "leaders-protest",
    match: re(["protest*", "riot", "unrest", "demonstration", "crackdown", "clash*"]),
    why: "The Bible tells us to pray for leaders, so that people can live in peace.",
    anchors: [
      { ref: "1 Timothy 2:1–2", text: bible("1 Timothy 2:1-2 | I urge … and dignity") },
      { ref: "Romans 12:18", text: bible("Romans 12:18") },
    ],
    prompts: [
      "Pray that nobody will be hurt.",
      "Pray that the leaders will listen to the people.",
      "Pray that the police and the soldiers will be patient.",
      "Pray that the churches will help people to make peace.",
    ],
  },
  {
    id: "leaders-diplomacy",
    match: re(["summit", "diplomat", "treaty", "bilateral", "envoy", "ambassador"]),
    why: "The Bible tells us to pray for leaders and to seek the good of the place where we live.",
    anchors: [
      { ref: "1 Timothy 2:1–2", text: bible("1 Timothy 2:1-2 | I urge … and dignity") },
      { ref: "Jeremiah 29:7", text: bible("Jeremiah 29:7 | Seek the … it prospers") },
      { ref: "Proverbs 16:7", text: bible("Proverbs 16:7") },
    ],
    prompts: [
      "Pray that the leaders will speak honestly and listen to each other.",
      "Pray that what they decide will help ordinary people.",
      "Pray that small countries will be treated fairly.",
      "Pray for the Christians who work in government.",
    ],
  },
];

/* ── FAMINE & HUNGER ────────────────────────────────────────────── */
const SUB_FAMINE: SubTopic[] = [
  {
    id: "famine-children",
    match: re(["child malnutri*", "child starv*", "children hungry", "infant mortality", "wasting", "stunted"]),
    why: "Jesus told people to let the children come to Him.",
    anchors: [
      { ref: "Matthew 19:14", text: bible("Matthew 19:14 | Let the … as these") },
      { ref: "Lamentations 4:4", text: bible("Lamentations 4:4") },
      { ref: "Matthew 25:35", text: bible("Matthew 25:35 | For I was … to eat") },
    ],
    prompts: [
      "Pray that food will reach these children today.",
      "Pray for their mothers and fathers.",
      "Pray for the nurses and the aid workers.",
      "Ask God how you and your church can help.",
    ],
  },
  {
    id: "famine-drought",
    match: re(["drought", "crop failure", "harvest fail", "dry season", "rainfall fail*"]),
    why: "Elijah prayed for rain, and God sent it.",
    anchors: [
      { ref: "James 5:17–18", text: bible("James 5:17-18 | Elijah || He prayed … half years || and the … its crops") },
      { ref: "Joel 2:23 (WEB)", text: bible("Joel 2:23 WEB | ^he gives you … as before") },
      { ref: "Psalm 65:9–10", text: bible("Psalm 65:9-10 | You attend … of water || You soften … with showers") },
    ],
    prompts: [
      "Pray for rain.",
      "Pray for the farmers and their animals.",
      "Pray for clean water for every family.",
      "Pray that people who have food will share it.",
    ],
  },
  {
    id: "famine-war-caused",
    match: re(["food blockade", "siege starv*", "war-driven famine", "weaponise food", "weaponize food"]),
    why: "The Bible says that God is against people who keep food from the hungry.",
    anchors: [
      { ref: "Ezekiel 18:7", text: bible("Ezekiel 18:7 | ^gives his … with clothing") },
      { ref: "Isaiah 58:6–7", text: bible("Isaiah 58:6-7 | Isn’t this … have chosen || Isn’t it … your home") },
      { ref: "Proverbs 11:26", text: bible("Proverbs 11:26") },
    ],
    prompts: [
      "Pray that food will be let in.",
      "Pray for the people who are giving the orders. Pray that they will change their minds.",
      "Pray for the children.",
      "Pray for the drivers who bring the food.",
    ],
  },
];

/* ── DISEASE & THE SICK ─────────────────────────────────────────── */
const SUB_DISEASE: SubTopic[] = [
  {
    id: "disease-outbreak",
    match: re(["outbreak", "epidemic", "pandemic", "cholera", "ebola", "measles", "polio"]),
    why: "Jesus touched sick people and healed them.",
    anchors: [
      { ref: "Numbers 16:48", text: bible("Numbers 16:48") },
      { ref: "Matthew 8:3", text: bible("Matthew 8:3") },
      { ref: "Psalm 91:6", text: bible("Psalm 91:6") },
    ],
    prompts: [
      "Pray for the people who are sick.",
      "Pray for the doctors and nurses. Pray that they will stay well.",
      "Pray that medicine and vaccines will arrive in time.",
      "Pray that the disease will stop spreading.",
    ],
  },
  {
    id: "disease-individual",
    match: re(["cancer", "diagnosis", "terminal", "tumor", "tumour", "leukemia", "leukaemia", "stroke"]),
    why: "The Bible tells us to pray for people who are sick.",
    anchors: [
      { ref: "James 5:14–15", text: bible("James 5:14-15 | Is any … the church || And the … him up") },
      { ref: "Psalm 103:3", text: bible("Psalm 103:3") },
      { ref: "Isaiah 53:4–5", text: bible("Isaiah 53:4-5 | Surely He … our sorrows || and by … are healed") },
    ],
    prompts: [
      "Pray for healing.",
      "Pray for the doctors who are treating them.",
      "Pray for the family.",
      "Pray that they will know that God is with them.",
    ],
  },
  {
    id: "disease-healthworkers",
    match: re(["health worker", "doctor", "nurse", "hospital", "ICU", "clinic"]),
    why: "Jesus told of a Samaritan who cared for a wounded man.",
    anchors: [
      { ref: "Colossians 4:14", text: bible("Colossians 4:14") },
      { ref: "Luke 10:34", text: bible("Luke 10:34 | He went … and wine || brought him … of him") },
      { ref: "Isaiah 40:31", text: bible("Isaiah 40:31 | But those … grow weary") },
    ],
    prompts: [
      "Pray for the doctors and nurses who are working now.",
      "Pray that they will have rest and the supplies that they need.",
      "Pray for their safety.",
      "Pray for the patients in their care.",
    ],
  },
];

/* ── NATURAL DISASTERS ──────────────────────────────────────────── */
const SUB_DISASTER: SubTopic[] = [
  {
    id: "disaster-earthquake",
    match: re(["earthquake", "tremor", "seismic"]),
    why: "The Bible says that God is our refuge, even when the earth shakes.",
    anchors: [
      { ref: "Psalm 46:1–3", text: bible("Psalm 46:1-2") },
      { ref: "Isaiah 54:10", text: bible("Isaiah 54:10 | Though the … from you") },
      { ref: "Hebrews 12:26–27", text: bible("Hebrews 12:26-27 | Once more … as well || that is … may remain") },
    ],
    prompts: [
      "Pray for people who may be trapped, and for the rescuers.",
      "Pray for the injured and for the hospitals.",
      "Pray for families who cannot go home tonight.",
      "Pray that the churches nearby will be able to help.",
    ],
  },
  {
    id: "disaster-flood",
    match: re(["flood", "flooding", "tsunami", "deluge", "burst its banks", "river overflow"]),
    why: "God promises to be with us in deep water.",
    anchors: [
      { ref: "Isaiah 43:2", text: bible("Isaiah 43:2 | When you … overwhelm you") },
      { ref: "Psalm 29:10", text: bible("Psalm 29:10") },
      { ref: "Matthew 14:25", text: bible("Matthew 14:25") },
    ],
    prompts: [
      "Pray for people who are waiting for rescue.",
      "Pray for clean water and dry shelter.",
      "Pray that disease will not spread.",
      "Pray for the churches and neighbours who are helping.",
    ],
  },
  {
    id: "disaster-fire",
    match: re(["wildfire", "bush fire", "bushfire", "blaze", "wildfires"]),
    why: "God promises to be with us in the fire.",
    anchors: [
      { ref: "Isaiah 43:2", text: bible("Isaiah 43:2 | When you walk … set you ablaze") },
      { ref: "Daniel 3:25", text: bible("Daniel 3:25 | I see four … the fire || and the … the gods") },
      { ref: "Psalm 46:1", text: bible("Psalm 46:1") },
    ],
    prompts: [
      "Pray for the firefighters.",
      "Pray for rain, and for the wind to drop.",
      "Pray for people who have lost their homes.",
      "Pray for those who had to leave quickly.",
    ],
  },
  {
    id: "disaster-heat",
    match: re(["heatwave", "heat wave", "extreme heat"]),
    why: "The Bible calls God a shade from the heat.",
    anchors: [
      { ref: "Isaiah 25:4", text: bible("Isaiah 25:4 | For You … the heat") },
      { ref: "Psalm 121:5–6", text: bible("Psalm 121:5-6") },
    ],
    prompts: [
      "Pray for old people, babies and the sick.",
      "Pray for people who have to work outside.",
      "Pray for enough clean water and power.",
      "Pray for cooler weather and rain.",
    ],
  },
  {
    id: "disaster-storm",
    match: re(["hurricane", "typhoon", "cyclone", "tornado", "storm surge"]),
    why: "Jesus told the storm to be still, and it was.",
    anchors: [
      { ref: "Mark 4:39 (WEB)", text: bible("Mark 4:39 WEB") },
      { ref: "Psalm 107:29", text: bible("Psalm 107:29") },
      { ref: "Nahum 1:3", text: bible("Nahum 1:3 | His path … His feet") },
    ],
    prompts: [
      "Pray that the storm will grow weaker.",
      "Pray that everyone will reach a safe place in time.",
      "Pray for the fishermen and the families on the coast.",
      "Pray for people who will have to rebuild.",
    ],
  },
];

/* ── TRAFFICKING & THE VULNERABLE ───────────────────────────────── */
const SUB_TRAFFICKING: SubTopic[] = [
  {
    id: "traf-children",
    match: re(["child trafficking", "child labor", "child labour", "child soldier", "missing child*", "street child*"]),
    why: "God sees children who are hurt, and He is angry when people harm them.",
    anchors: [
      { ref: "Matthew 18:6", text: bible("Matthew 18:6") },
      { ref: "Psalm 10:14", text: bible("Psalm 10:14") },
      { ref: "Isaiah 61:1", text: bible("Isaiah 61:1 | He has sent || to proclaim … the prisoners") },
    ],
    prompts: [
      "Pray that the missing children will be found.",
      "Pray for the people who are searching for them.",
      "Pray for the homes that care for rescued children.",
      "Pray that the people who do this will be stopped.",
    ],
  },
  {
    id: "traf-women",
    match: re(["sex trafficking", "forced marriage", "forced prostitution", "brothel raid", "human trafficking"]),
    why: "Hagar called God the One who sees her.",
    anchors: [
      { ref: "Genesis 16:13", text: bible("Genesis 16:13 | So Hagar … sees me") },
      { ref: "Psalm 10:17–18", text: bible("Psalm 10:17-18 | You will incline … terror no more") },
      { ref: "Luke 4:18", text: bible("Luke 4:18 | ^He has … the poor || to release the oppressed") },
    ],
    prompts: [
      "Pray that the women who are held will be freed.",
      "Pray for the homes that help them to heal.",
      "Pray for honest police and judges.",
      "Pray that the people who sell them will be stopped, and will repent.",
    ],
  },
];

/* ── REFUGEES & THE DISPLACED ───────────────────────────────────── */
const SUB_REFUGEES: SubTopic[] = [
  {
    id: "ref-sea",
    match: re(["boat capsiz*", "mediterranean migrant", "drown*", "shipwreck*", "channel crossing", "rubber boat"]),
    why: "When Peter was sinking, Jesus reached out His hand and caught him.",
    anchors: [
      { ref: "Matthew 14:31", text: bible("Matthew 14:31") },
      { ref: "Psalm 107:28–30", text: bible("Psalm 107:28-29 | Then they … a whisper") },
      { ref: "Matthew 25:35", text: bible("Matthew 25:35 | I was a … took Me in") },
    ],
    prompts: [
      "Pray for people who are still at sea.",
      "Pray for the rescue crews.",
      "Pray for the families who are waiting for news.",
      "Pray that people will not have to risk their lives to find safety.",
    ],
  },
  {
    id: "ref-camp",
    match: re(["refugee camp", "displacement camp", "IDP camp", "camp condition*", "tent settlement"]),
    why: "The Bible tells us to love the foreigner as ourselves.",
    anchors: [
      { ref: "Leviticus 19:34", text: bible("Leviticus 19:34 | You must … as yourself") },
      { ref: "Deuteronomy 10:18–19", text: bible("Deuteronomy 10:18-19 | He executes justice … love the foreigner") },
      { ref: "Hebrews 13:2", text: bible("Hebrews 13:2") },
    ],
    prompts: [
      "Pray for food, warm shelter and clean water in the camps.",
      "Pray for the children who are missing school.",
      "Pray for the Christians in the camps, and for their churches.",
      "Pray that families will be able to go home or find a new one.",
    ],
  },
  {
    id: "ref-border",
    match: re(["border closure", "deport*", "asylum", "asylum-seeker", "asylum seeker", "border policy"]),
    why: "The Bible tells us to love the foreigner as ourselves.",
    anchors: [
      { ref: "Zechariah 7:10", text: bible("Zechariah 7:10") },
      { ref: "Isaiah 1:17", text: bible("Isaiah 1:17") },
      { ref: "Matthew 25:35", text: bible("Matthew 25:35 | I was a … took Me in") },
    ],
    prompts: [
      "Pray for the people who are waiting for a decision.",
      "Pray that the officers will be fair and kind.",
      "Pray that families will stay together.",
      "Pray that lawmakers will be wise.",
    ],
  },
];

/* ── THE GOSPEL & THE NATIONS ───────────────────────────────────── */
const SUB_GOSPEL: SubTopic[] = [
  {
    id: "gospel-revival",
    match: re(["revival", "mass baptism", "baptiz*", "thousands came to Christ", "evangeli*", "great commission"]),
    why: "There is joy in heaven when one person turns to God.",
    anchors: [
      { ref: "Luke 15:10", text: bible("Luke 15:10 | I tell … who repents") },
      { ref: "Acts 2:41", text: bible("Acts 2:41") },
      { ref: "Matthew 9:38", text: bible("Matthew 9:38") },
    ],
    prompts: [
      "Thank God for each person who has come to Jesus.",
      "Pray that they will find a good church.",
      "Pray for the people who are teaching them.",
      "Pray for more workers.",
    ],
  },
  {
    id: "gospel-bible-translation",
    match: re(["bible translation", "scripture translation", "new testament published", "first translation", "scripture access"]),
    why: "The Bible says that people of every language will worship God.",
    anchors: [
      { ref: "Acts 2:11", text: bible("Acts 2:11 | ^we hear … own tongues") },
      { ref: "Revelation 7:9", text: bible("Revelation 7:9 | ^a multitude || from every … the Lamb") },
      { ref: "Isaiah 55:11", text: bible("Isaiah 55:11 | ^so My word … Me empty") },
    ],
    prompts: [
      "Thank God for the translators.",
      "Pray that the Bibles will arrive safely.",
      "Pray for the people who will read it for the first time.",
      "Pray for the languages that still have no Bible.",
    ],
  },
  {
    id: "gospel-unreached",
    match: re(["unreached", "frontier mission", "people group", "previously closed", "underground church"]),
    why: "Jesus told us to ask God for more workers.",
    anchors: [
      { ref: "Matthew 9:37–38", text: bible("Matthew 9:37-38 | The harvest … His harvest") },
      { ref: "Romans 10:14–15", text: bible("Romans 10:14-15 | And how can they hear … preach unless they are sent") },
      { ref: "Acts 16:9", text: bible("Acts 16:9 | Come over … help us") },
    ],
    prompts: [
      "Pray for people who have never heard about Jesus.",
      "Pray for the Christians who live near them.",
      "Pray that churches will send workers.",
      "Pray that people will be ready to listen.",
    ],
  },
];

/* ── PEACE OF JERUSALEM / ISRAEL ────────────────────────────────── */
const SUB_ISRAEL: SubTopic[] = [
  {
    id: "isr-hostages",
    match: re(["hostage*", "captive*", "abduct*", "kidnap*"]),
    why: "The Bible tells us to remember people who are held captive.",
    anchors: [
      { ref: "Hebrews 13:3", text: bible("Hebrews 13:3") },
      { ref: "Psalm 126:1", text: bible("Psalm 126:1") },
      { ref: "Isaiah 49:25", text: bible("Isaiah 49:25 | I will … your children") },
    ],
    prompts: [
      "Pray that every captive will come home.",
      "Pray for their families.",
      "Pray that the people who are negotiating will succeed.",
      "Pray for Israeli and Palestinian families who grieve.",
    ],
  },
  {
    id: "isr-civilians",
    match: re(["civilian", "gaza", "rafah", "tel aviv", "west bank", "ramallah", "settler", "displaced"]),
    why: "The Bible says that Jesus Himself is our peace.",
    anchors: [
      { ref: "Ephesians 2:14", text: bible("Ephesians 2:14") },
      { ref: "Psalm 122:6", text: bible("Psalm 122:6") },
      { ref: "Romans 12:18", text: bible("Romans 12:18") },
    ],
    prompts: [
      "Pray for the safety of Israeli families.",
      "Pray for the safety of Palestinian families.",
      "Pray for the Christians there, both Arab and Jewish.",
      "Pray for an end to the violence.",
    ],
  },
  {
    id: "isr-gospel",
    match: re(["messianic", "arab christian", "palestinian christian", "house church", "believer"]),
    why: "In Christ, Jewish people and people of other nations become one family.",
    anchors: [
      { ref: "Romans 10:1", text: bible("Romans 10:1") },
      { ref: "Ephesians 3:6", text: bible("Ephesians 3:6") },
      { ref: "Acts 1:8", text: bible("Acts 1:8 | ^you will be … of the earth") },
    ],
    prompts: [
      "Pray for the Christians in Jerusalem and across the land.",
      "Pray for Arab and Jewish Christians who worship together.",
      "Pray that many people will come to know Jesus.",
      "Pray for their safety.",
    ],
  },
];

/* ── Registry ───────────────────────────────────────────────────── */
const SUB_TOPICS: Record<string, SubTopic[]> = {
  war: SUB_WAR,
  persecution: SUB_PERSECUTION,
  leaders: SUB_LEADERS,
  famine: SUB_FAMINE,
  disease: SUB_DISEASE,
  disaster: SUB_DISASTER,
  trafficking: SUB_TRAFFICKING,
  refugees: SUB_REFUGEES,
  gospel: SUB_GOSPEL,
  israel: SUB_ISRAEL,
};

/* ──────────────────────────────────────────────────────────────────
   Public API
────────────────────────────────────────────────────────────────── */

export type StoryPrayer = {
  /** Final why-line — the sub-topic's if matched, else the category's. */
  why: string;
  anchors: { ref: string; text: string }[];
  prompts: string[];
  /** Tag we matched on (or "general"), surfaced as a subtle label. */
  subId: string;
  subLabel: string;
};

const SUB_LABELS: Record<string, string> = {
  "war-ceasefire": "Peace talks",
  "war-tension": "Danger of war",
  "war-airstrike": "Air attacks",
  "war-casualties": "People killed",
  "war-hostage": "Hostages",
  "war-soldiers": "Soldiers",
  "war-civilians": "Civilians caught in conflict",
  "war-coup": "Power taken by force",
  "persec-arrest": "Believers in prison",
  "persec-church-attack": "Attack on the church",
  "persec-attack": "Christians attacked",
  "persec-blasphemy-law": "Laws against the Gospel",
  "persec-pastor": "A pastor killed",
  "leaders-election": "Election",
  "leaders-corruption": "Corruption",
  "leaders-sanctions": "Economic pressure between nations",
  "leaders-protest": "Protests",
  "leaders-diplomacy": "Diplomacy",
  "famine-children": "Children going hungry",
  "famine-drought": "Drought",
  "famine-war-caused": "Hunger as a weapon",
  "disease-outbreak": "Outbreak",
  "disease-individual": "A hard diagnosis",
  "disease-healthworkers": "Those who care for the sick",
  "disaster-earthquake": "Earthquake",
  "disaster-flood": "Flood",
  "disaster-fire": "Wildfire",
  "disaster-heat": "Heatwave",
  "disaster-storm": "Storm",
  "traf-children": "Children trafficked",
  "traf-women": "Women trafficked",
  "ref-sea": "At sea",
  "ref-camp": "In the camps",
  "ref-border": "At the border",
  "gospel-revival": "Revival",
  "gospel-bible-translation": "Bible translation",
  "gospel-unreached": "People who have not heard",
  "isr-hostages": "Hostages",
  "isr-civilians": "Civilians on every side",
  "isr-gospel": "Believers in the land",
};

/**
 * Read the story and return the most-fitting scripture set.
 *
 * Matching: title + description, lowercased, whole-word; the FIRST
 * sub-topic to fire wins (order = priority). Falls back to the
 * category's general anchors + prompts when nothing fires.
 */
export function prayerFor(
  category: PrayerCategory,
  title: string,
  description: string | null,
): StoryPrayer {
  const subs = SUB_TOPICS[category.id];
  const hay = `${title} ${description ?? ""}`;
  if (subs) {
    for (const s of subs) {
      if (s.match.test(hay) && !s.unless?.test(hay)) {
        return {
          why: s.why,
          anchors: s.anchors,
          prompts: s.prompts,
          subId: s.id,
          subLabel: SUB_LABELS[s.id] ?? "",
        };
      }
    }
  }
  return {
    why: category.why,
    anchors: category.anchors,
    prompts: category.prompts,
    subId: "general",
    subLabel: "",
  };
}
