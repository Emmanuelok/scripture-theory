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
    why: "When peace is being negotiated, Scripture calls peacemakers blessed and asks the Lord to break the bow Himself.",
    anchors: [
      { ref: "Matthew 5:9", text: bible("Matthew 5:9") },
      { ref: "Isaiah 2:4", text: bible("Isaiah 2:4 | They will … for war") },
      { ref: "Psalm 46:9", text: bible("Psalm 46:9 | He makes … the spear") },
    ],
    prompts: [
      "Pray for honesty and patience at the negotiating table, that hidden agendas would be exposed and good faith found.",
      "Pray for the peacemakers Jesus called blessed, the people building bridges that no headline names.",
      "Pray that the bow itself would be broken, not just laid down.",
      "Pray for the families who have already lost, that any peace would honour their grief.",
    ],
  },
  {
    id: "war-airstrike",
    match: re(["airstrike", "missile strike", "bombing", "shelling", "drone strike", "bombard*"]),
    why: "When fire falls from the sky, Scripture is for those underneath: God hears the cry of the afflicted and is close to the broken-hearted.",
    anchors: [
      { ref: "Psalm 34:18", text: bible("Psalm 34:18") },
      { ref: "Psalm 10:17–18", text: bible("Psalm 10:17-18 | You have … and oppressed") },
      { ref: "Psalm 91:4", text: bible("Psalm 91:4 | He will … find refuge") },
    ],
    prompts: [
      "Pray for those still searching the rubble, that a hand would find a hand alive.",
      "Pray for the medics working without sleep.",
      "Pray for the children who watched it happen, that Jesus, who loves children, would meet them in their dreams.",
      "Pray for the soul who fired the strike, that conscience would not let them sleep until they repent.",
    ],
  },
  {
    id: "war-casualties",
    match: re(["killed", "dead", "casualties", "wounded", "death toll", "bereaved", "mass grave"]),
    why: "Where there are bodies and bereaved, Scripture promises that God Himself is near, and that not one of the small ones is forgotten.",
    anchors: [
      { ref: "Psalm 34:18", text: bible("Psalm 34:18") },
      { ref: "Revelation 21:4", text: bible("Revelation 21:4 | He will … or pain") },
      { ref: "John 11:35", text: "Jesus wept." },
    ],
    prompts: [
      "Pray by name for one family bereaved today. Even if you have to invent the name in your own heart, the Father knows them.",
      "Pray for the friends who saw it and cannot sleep.",
      "Pray that the day be hastened when He wipes every tear with His own hand.",
      "Pray that the dead would have heard the Gospel before they fell.",
    ],
  },
  {
    id: "war-hostage",
    match: re(["hostage", "kidnap*", "abduct*", "captive*", "abducted"]),
    why: "When believers and innocents are held, Scripture remembers prisoners as though chained with them, and asks the Lord to set the captives free.",
    anchors: [
      { ref: "Hebrews 13:3", text: bible("Hebrews 13:3") },
      { ref: "Isaiah 61:1", text: bible("Isaiah 61:1 | LORD has anointed || to proclaim … the prisoners") },
      { ref: "Acts 12:5", text: bible("Acts 12:5") },
    ],
    prompts: [
      "Pray for each captive by what little you know of them (name, age, family) and ask the Lord to be in the cell.",
      "Pray for the captors, that the Spirit would soften one of them tonight.",
      "Pray for the families waiting at home in unbearable silence.",
      "Pray that, if release is possible, today be the day.",
    ],
  },
  {
    id: "war-soldiers",
    match: re(["soldier", "troops", "army", "marines", "battalion", "frontline", "trench"]),
    why: "Soldiers stand on both sides of every front. Scripture asks for the Lord's eye on them and prays that they would meet Christ before they meet death.",
    anchors: [
      { ref: "Psalm 18:2", text: bible("Psalm 18:2 | The LORD … take refuge") },
      { ref: "Romans 14:8", text: bible("Romans 14:8") },
      { ref: "Luke 7:9", text: bible("Luke 7:9 | I tell … great faith") },
    ],
    prompts: [
      "Pray for the soldiers on every side, that they would meet Christ before they meet death.",
      "Pray for restraint in the moment of fear, and mercy in the moment of victory.",
      "Pray for the chaplains and pastors walking the lines.",
      "Pray for those who will come home wounded in places no one can see.",
    ],
  },
  {
    id: "war-civilians",
    match: re(["civilian", "refugee", "displaced", "evacuat*", "shelter", "humanitarian corridor"]),
    why: "When the line moves over the houses of ordinary people, Scripture commands us to remember the foreigner, the widow, and the child in the line of fire.",
    anchors: [
      { ref: "Psalm 146:9", text: bible("Psalm 146:9 | The LORD … the widow") },
      { ref: "Isaiah 25:4", text: bible("Isaiah 25:4 | For You … the heat") },
      { ref: "Matthew 25:35", text: bible("Matthew 25:35 | I was a … took Me in") },
    ],
    prompts: [
      "Pray for safe passage and for any corridor, however narrow.",
      "Pray for the aid workers risking everything to get bread through.",
      "Pray for the churches receiving the displaced, that they would have room and patience for months, not days.",
      "Pray for one specific child whose face you've seen on the news.",
    ],
  },
  {
    id: "war-coup",
    match: re(["coup", "junta", "military takeover", "overthrow", "putsch"]),
    why: "When power changes by force, Scripture appeals over the heads of generals to the Lord who removes kings and sets up kings.",
    anchors: [
      { ref: "Daniel 2:21", text: bible("Daniel 2:21 | He changes … establishes them") },
      { ref: "Proverbs 21:1", text: bible("Proverbs 21:1") },
      { ref: "Romans 13:1", text: bible("Romans 13:1 | Everyone must … from God") },
    ],
    prompts: [
      "Pray that the country would not pay in blood for the change of power.",
      "Pray for the church to be wise, neither flattering the new authority nor inflaming the old.",
      "Pray for the journalists and judges already at risk for telling the truth.",
      "Pray for the Lord to give the people, not the strongest, the throne.",
    ],
  },
];

/* ── PERSECUTION ────────────────────────────────────────────────── */
const SUB_PERSECUTION: SubTopic[] = [
  {
    id: "persec-arrest",
    match: re(["arrest", "detain*", "jailed", "prison", "imprison*", "custody", "convicted of blasphemy"]),
    why: "When believers are jailed for the Name, Scripture remembers them as fellow-prisoners and asks the Lord to act as He did for Peter.",
    anchors: [
      { ref: "Hebrews 13:3", text: bible("Hebrews 13:3") },
      { ref: "Acts 12:5", text: bible("Acts 12:5") },
      { ref: "Acts 16:25", text: bible("Acts 16:25") },
    ],
    prompts: [
      "Pray for the believer in the cell tonight: for sleep, for songs at midnight and for the Lord's nearness.",
      "Pray that the lawyers who defend them would have courage and skill.",
      "Pray for the families who lost the income when the believer was taken.",
      "Pray for the guards, that one of them would hear what is being sung and ask why.",
    ],
  },
  {
    id: "persec-church-attack",
    match: re(["church attack", "church bombing", "cathedral attack", "monastery attack", "burned the church", "church arson"]),
    why: "When the gathering itself is attacked, Scripture promises that the gates of hell will not prevail, and it prays for boldness in the very hour of fear.",
    anchors: [
      { ref: "Matthew 16:18", text: bible("Matthew 16:18") },
      { ref: "Acts 4:29", text: bible("Acts 4:29") },
      { ref: "Tertullian", text: "The blood of the martyrs is the seed of the church." },
    ],
    prompts: [
      "Pray for the wounded and bereaved in the congregation tonight.",
      "Pray for the pastor, that he would be the first comforter and the last man to leave.",
      "Pray for the believers who will come to next Sunday's service braver than the last.",
      "Pray for the attackers, that the Lord would do with them what He did with Saul of Tarsus.",
    ],
  },
  {
    id: "persec-blasphemy-law",
    match: re(["blasphemy law", "anti-conversion law", "conversion ban", "apostasy law", "forced conversion"]),
    why: "When the law itself stands against the Gospel, Scripture says we must obey God rather than men, and it asks for an open door for the Word.",
    anchors: [
      { ref: "Acts 5:29", text: bible("Acts 5:29 | We must … than men") },
      { ref: "2 Thessalonians 3:1", text: bible("2 Thessalonians 3:1 | ^pray for … with you") },
      { ref: "Matthew 5:10–12", text: bible("Matthew 5:10") },
    ],
    prompts: [
      "Pray for the believers facing a law that criminalises their faith.",
      "Pray for the legislators, that the Lord would change one heart in the chamber.",
      "Pray for the underground church to be wise as serpents and innocent as doves.",
      "Pray that the door for the Word would not be closed.",
    ],
  },
  {
    id: "persec-pastor",
    match: re(["pastor killed", "priest killed", "bishop killed", "missionar* killed", "martyr*"]),
    why: "When a shepherd is taken, Scripture honours the Good Shepherd who lays down His life, and asks for the next servant to be raised up.",
    anchors: [
      { ref: "John 10:11", text: bible("John 10:11") },
      { ref: "Revelation 6:9–10", text: bible("Revelation 6:9-10 | I saw under … had upheld || How long") },
      { ref: "Philippians 1:21", text: bible("Philippians 1:21") },
    ],
    prompts: [
      "Pray for the bereaved family, that the Lord would be their husband and Father.",
      "Pray for the flock left behind, that the wolves would not scatter them.",
      "Pray for the Lord of the harvest to send another labourer into that field.",
      "Pray for the killers, that the prayer of the dying martyr would be heard.",
    ],
  },
];

/* ── LEADERS & GOVERNMENTS ──────────────────────────────────────── */
const SUB_LEADERS: SubTopic[] = [
  {
    id: "leaders-election",
    match: re(["election", "voted", "votes", "ballot", "primary", "campaign", "polling", "elected"]),
    why: "On election day, Scripture does not pray for a party but asks the Lord, who turns kings' hearts like watercourses, to set up righteous rule.",
    anchors: [
      { ref: "Proverbs 21:1", text: bible("Proverbs 21:1") },
      { ref: "Daniel 2:21", text: bible("Daniel 2:21 | He changes … establishes them") },
      { ref: "Proverbs 14:34", text: bible("Proverbs 14:34") },
    ],
    prompts: [
      "Pray for honest counting, peaceful queues, and accepted results.",
      "Pray for the one who will lose, that pride would not turn into violence.",
      "Pray for the one who will win, that the office would not corrupt them.",
      "Pray for the believers voting, that the Kingdom would shape the ballot more than the tribe.",
    ],
  },
  {
    id: "leaders-corruption",
    match: re(["corruption", "bribery", "scandal", "indict*", "impeach*", "money laundering", "fraud"]),
    why: "When public trust is sold, Scripture warns that God will not acquit the guilty, and asks the Lord to expose and to cleanse.",
    anchors: [
      { ref: "Proverbs 28:13", text: bible("Proverbs 28:13") },
      { ref: "Isaiah 1:23", text: bible("Isaiah 1:23 | Your rulers … after rewards") },
      { ref: "Luke 8:17", text: bible("Luke 8:17") },
    ],
    prompts: [
      "Pray for protection and integrity for the investigators and the whistle-blowers.",
      "Pray for the judges, that the verdict would not be sold.",
      "Pray that those who hid evil would come to repentance before they come to prison.",
      "Pray for the people robbed, that what was stolen would somehow return.",
    ],
  },
  {
    id: "leaders-sanctions",
    match: re(["sanction", "tariff", "trade war", "embargo", "trade dispute"]),
    why: "Where nations punish nations with money, Scripture remembers the ordinary worker most hurt by it, and prays that the strong would not despise the small.",
    anchors: [
      { ref: "Proverbs 22:22–23", text: bible("Proverbs 22:22-23") },
      { ref: "Amos 5:24", text: bible("Amos 5:24") },
      { ref: "1 Timothy 2:1–2", text: bible("1 Timothy 2:1-2 | I urge … in authority") },
    ],
    prompts: [
      "Pray for the families who already cannot afford bread.",
      "Pray for the negotiators, that pride would not block a workable compromise.",
      "Pray for the church in both countries, that no political loyalty would divide the Body.",
    ],
  },
  {
    id: "leaders-diplomacy",
    match: re(["summit", "diplomat", "treaty", "bilateral", "envoy", "ambassador"]),
    why: "When kings meet, Scripture asks the Lord to put His own words in their mouths and the welfare of all peoples in their hearts.",
    anchors: [
      { ref: "1 Timothy 2:1–2", text: bible("1 Timothy 2:1-2 | I urge … and dignity") },
      { ref: "Jeremiah 29:7", text: bible("Jeremiah 29:7 | Seek the … it prospers") },
      { ref: "Proverbs 16:7", text: bible("Proverbs 16:7") },
    ],
    prompts: [
      "Pray for the translators, that no nuance be lost where the wrong word could cost lives.",
      "Pray for the believers in both delegations, that they would witness quietly by their conduct.",
      "Pray for the small countries at the table, that they would not be steamrolled.",
      "Pray that the Lord would make even enemies be at peace.",
    ],
  },
];

/* ── FAMINE & HUNGER ────────────────────────────────────────────── */
const SUB_FAMINE: SubTopic[] = [
  {
    id: "famine-children",
    match: re(["child malnutri*", "child starv*", "children hungry", "infant mortality", "wasting", "stunted"]),
    why: "When children are hungry, Scripture quotes a Saviour who took a child in His arms and said the Kingdom belongs to such as these.",
    anchors: [
      { ref: "Matthew 19:14", text: bible("Matthew 19:14 | Let the … as these") },
      { ref: "Lamentations 4:4", text: bible("Lamentations 4:4") },
      { ref: "Matthew 25:35", text: bible("Matthew 25:35 | For I was … to eat") },
    ],
    prompts: [
      "Pray for the mothers nursing on empty.",
      "Pray for the nurses weighing children every morning and writing the small numbers down.",
      "Pray that the food convoy gets through tonight.",
      "Pray for the Church to give until it costs us.",
    ],
  },
  {
    id: "famine-drought",
    match: re(["drought", "crop failure", "harvest fail", "dry season", "rainfall fail*"]),
    why: "When the rain doesn't come, Scripture remembers an Elijah who prayed seven times and a Lord who sends the early and the latter rains.",
    anchors: [
      { ref: "James 5:17–18", text: bible("James 5:17-18 | Elijah || He prayed … half years || and the … its crops") },
      { ref: "Joel 2:23 (WEB)", text: bible("Joel 2:23 WEB | ^he gives you … as before") },
      { ref: "Psalm 65:9–10", text: bible("Psalm 65:9-10 | You attend … of water || You soften … with showers") },
    ],
    prompts: [
      "Pray specifically for rain, asking for it by name the way Elijah did.",
      "Pray for the farmers losing the next season's seed to today's hunger.",
      "Pray for the agronomists and well-diggers.",
      "Pray for the churches to share the harvest of those who still have one.",
    ],
  },
  {
    id: "famine-war-caused",
    match: re(["food blockade", "siege starv*", "war-driven famine", "weaponise food", "weaponize food"]),
    why: "When hunger is used as a weapon, Scripture warns that God will judge those who keep food from the hungry, and asks for the siege to be broken.",
    anchors: [
      { ref: "Ezekiel 18:7", text: bible("Ezekiel 18:7 | ^gives his … with clothing") },
      { ref: "Isaiah 58:6–7", text: bible("Isaiah 58:6-7 | Isn’t this … have chosen || Isn’t it … your home") },
      { ref: "Proverbs 11:26", text: bible("Proverbs 11:26") },
    ],
    prompts: [
      "Pray for the besieged to receive bread tonight, by miracle or by mercy.",
      "Pray for the soul of the commander withholding it.",
      "Pray for the bakers still trying to bake on nothing.",
      "Pray for the Lord to remember the children who can no longer cry.",
    ],
  },
];

/* ── DISEASE & THE SICK ─────────────────────────────────────────── */
const SUB_DISEASE: SubTopic[] = [
  {
    id: "disease-outbreak",
    match: re(["outbreak", "epidemic", "pandemic", "cholera", "ebola", "measles", "polio"]),
    why: "When disease spreads, Scripture asks the Lord who healed the leper to stop the contagion, and prays for wisdom for those who care for the sick.",
    anchors: [
      { ref: "Numbers 16:48", text: bible("Numbers 16:48") },
      { ref: "Matthew 8:3", text: bible("Matthew 8:3") },
      { ref: "Psalm 91:6", text: bible("Psalm 91:6") },
    ],
    prompts: [
      "Pray for the doctors and nurses going back in tomorrow.",
      "Pray for the supply chain of vaccines and medicine.",
      "Pray for the parents wondering whether to keep the children home.",
      "Pray that the Lord would stand between the dead and the living.",
    ],
  },
  {
    id: "disease-individual",
    match: re(["cancer", "diagnosis", "terminal", "tumor", "tumour", "leukemia", "leukaemia", "stroke"]),
    why: "When one believer faces a hard diagnosis, Scripture asks the elders to anoint with oil and the prayer of faith to save the sick.",
    anchors: [
      { ref: "James 5:14–15", text: bible("James 5:14-15 | Is any … the church || And the … him up") },
      { ref: "Psalm 103:3", text: bible("Psalm 103:3") },
      { ref: "Isaiah 53:4–5", text: bible("Isaiah 53:4-5 | Surely He … our sorrows || and by … are healed") },
    ],
    prompts: [
      "Pray for the surgeons' hands tomorrow.",
      "Pray for the patient's faith, that fear would not be the loudest voice.",
      "Pray for the family carrying them, for strength through the long visits.",
      "Pray that, whether healed today or healed at the resurrection, they would know whose they are.",
    ],
  },
  {
    id: "disease-healthworkers",
    match: re(["health worker", "doctor", "nurse", "hospital", "ICU", "clinic"]),
    why: "Scripture honours the work of healing (Luke the physician, the Good Samaritan paying the innkeeper) and asks the Lord to sustain those who carry it.",
    anchors: [
      { ref: "Colossians 4:14", text: bible("Colossians 4:14") },
      { ref: "Luke 10:34", text: bible("Luke 10:34 | He went … and wine || brought him … of him") },
      { ref: "Isaiah 40:31", text: bible("Isaiah 40:31 | But those … grow weary") },
    ],
    prompts: [
      "Pray for the worker on the night shift right now.",
      "Pray against the kind of exhaustion that makes mistakes.",
      "Pray for compassion that doesn't burn out.",
      "Pray for the believers among them to bring Christ quietly into every ward.",
    ],
  },
];

/* ── NATURAL DISASTERS ──────────────────────────────────────────── */
const SUB_DISASTER: SubTopic[] = [
  {
    id: "disaster-earthquake",
    match: re(["earthquake", "tremor", "seismic"]),
    why: "When the ground itself moves, Scripture answers with Psalm 46: God is our refuge though the earth give way.",
    anchors: [
      { ref: "Psalm 46:1–3", text: bible("Psalm 46:1-2") },
      { ref: "Isaiah 54:10", text: bible("Isaiah 54:10 | Though the … from you") },
      { ref: "Hebrews 12:26–27", text: bible("Hebrews 12:26-27 | Once more … as well || that is … may remain") },
    ],
    prompts: [
      "Pray for speed and tenderness for the rescuers in the rubble.",
      "Pray for the children pulled out alive, and for the ones who weren't.",
      "Pray for the believers nearby with shovels and bread, that they would be the hands that help.",
      "Pray that the kingdom which cannot be shaken would remain.",
    ],
  },
  {
    id: "disaster-flood",
    match: re(["flood", "flooding", "tsunami", "deluge", "burst its banks", "river overflow"]),
    why: "When the waters rise, Scripture remembers a Saviour who walked on the sea and a Father who promises the floods will not sweep His people away.",
    anchors: [
      { ref: "Isaiah 43:2", text: bible("Isaiah 43:2 | When you … overwhelm you") },
      { ref: "Psalm 29:10", text: bible("Psalm 29:10") },
      { ref: "Matthew 14:25", text: bible("Matthew 14:25") },
    ],
    prompts: [
      "Pray for those still on roofs and trees waiting for the boats.",
      "Pray for clean drinking water.",
      "Pray against the cholera that follows the flood.",
      "Pray for strength and grace for the believers boating in to neighbours' homes.",
    ],
  },
  {
    id: "disaster-fire",
    match: re(["wildfire", "bush fire", "bushfire", "blaze", "wildfires"]),
    why: "When the fires spread, Scripture points to the Lord who walked with three young men in the furnace, and promises that the flame will not consume.",
    anchors: [
      { ref: "Isaiah 43:2", text: bible("Isaiah 43:2 | When you walk … set you ablaze") },
      { ref: "Daniel 3:25", text: bible("Daniel 3:25 | I see four … the fire || and the … the gods") },
      { ref: "Psalm 46:1", text: bible("Psalm 46:1") },
    ],
    prompts: [
      "Pray for protection and sleep for the firefighters.",
      "Pray for the wind to shift away from the towns.",
      "Pray for the farmers and homeowners losing everything tonight.",
      "Pray for the rain.",
    ],
  },
  {
    id: "disaster-storm",
    match: re(["hurricane", "typhoon", "cyclone", "tornado", "storm surge"]),
    why: "When the great wind comes, Scripture remembers Jesus stilling the storm with a word, and prays, 'Peace, be still.'",
    anchors: [
      { ref: "Mark 4:39 (WEB)", text: bible("Mark 4:39 WEB") },
      { ref: "Psalm 107:29", text: bible("Psalm 107:29") },
      { ref: "Nahum 1:3", text: bible("Nahum 1:3 | His path … His feet") },
    ],
    prompts: [
      "Pray for the path of the storm to weaken before landfall.",
      "Pray for the early-warning systems and shelters.",
      "Pray for the fishermen and the families along the coast.",
      "Simply pray, 'Peace, be still.'",
    ],
  },
];

/* ── TRAFFICKING & THE VULNERABLE ───────────────────────────────── */
const SUB_TRAFFICKING: SubTopic[] = [
  {
    id: "traf-children",
    match: re(["child trafficking", "child labor", "child labour", "child soldier", "missing child*", "street child*"]),
    why: "When children are bought and sold, Scripture warns it were better a millstone be hung round the trafficker's neck, and it prays for rescue.",
    anchors: [
      { ref: "Matthew 18:6", text: bible("Matthew 18:6") },
      { ref: "Psalm 10:14", text: bible("Psalm 10:14") },
      { ref: "Isaiah 61:1", text: bible("Isaiah 61:1 | He has sent || to proclaim … the prisoners") },
    ],
    prompts: [
      "Pray by name for one missing child. Even if you have to invent the name, the Father knows them.",
      "Pray for the rescue teams already on the move.",
      "Pray for safe houses and the believers who run them.",
      "Pray for the buyers, that conscience would not let them eat or sleep.",
    ],
  },
  {
    id: "traf-women",
    match: re(["sex trafficking", "forced marriage", "forced prostitution", "brothel raid", "human trafficking"]),
    why: "Where women are violated, Scripture remembers that the God who saw Hagar in the wilderness is the God who sees, and that He acts for the oppressed.",
    anchors: [
      { ref: "Genesis 16:13", text: bible("Genesis 16:13 | So Hagar … sees me") },
      { ref: "Psalm 10:17–18", text: bible("Psalm 10:17-18 | You will incline … terror no more") },
      { ref: "Luke 4:18", text: bible("Luke 4:18 | ^He has … the poor || to release the oppressed") },
    ],
    prompts: [
      "Pray for tonight's rescue, that doors would open and the right addresses be known.",
      "Pray for the recovery shelters and for every form of healing the women will need.",
      "Pray for integrity for the police officers who work this beat in a corrupt system.",
      "Pray for the traffickers, that the Lord would frighten them into repentance.",
    ],
  },
];

/* ── REFUGEES & THE DISPLACED ───────────────────────────────────── */
const SUB_REFUGEES: SubTopic[] = [
  {
    id: "ref-sea",
    match: re(["boat capsiz*", "mediterranean migrant", "drown*", "shipwreck*", "channel crossing", "rubber boat"]),
    why: "When the sea takes the desperate, Scripture remembers a Saviour who reached for Peter in the waves, and prays for hands to do the same.",
    anchors: [
      { ref: "Matthew 14:31", text: bible("Matthew 14:31") },
      { ref: "Psalm 107:28–30", text: bible("Psalm 107:28-29 | Then they … a whisper") },
      { ref: "Matthew 25:35", text: bible("Matthew 25:35 | I was a … took Me in") },
    ],
    prompts: [
      "Pray for the coastguard and rescue ships still searching tonight.",
      "Pray for the families who will not hear from someone tomorrow.",
      "Pray for the churches on receiving coasts to be quick to welcome and slow to suspect.",
      "Pray that the conditions making people choose the sea would change.",
    ],
  },
  {
    id: "ref-camp",
    match: re(["refugee camp", "displacement camp", "IDP camp", "camp condition*", "tent settlement"]),
    why: "When the displaced settle into camps, Scripture asks us to love the stranger as ourselves, because we too were strangers.",
    anchors: [
      { ref: "Leviticus 19:34", text: bible("Leviticus 19:34 | You must … as yourself") },
      { ref: "Deuteronomy 10:18–19", text: bible("Deuteronomy 10:18-19 | He executes justice … love the foreigner") },
      { ref: "Hebrews 13:2", text: bible("Hebrews 13:2") },
    ],
    prompts: [
      "Pray for the camp through the coming winter or dry season.",
      "Pray for the believers among the refugees to plant churches in the tents.",
      "Pray for the host country, that compassion would outlive the news cycle.",
      "Pray for one specific family by name if you can find it.",
    ],
  },
  {
    id: "ref-border",
    match: re(["border closure", "deport*", "asylum", "asylum-seeker", "asylum seeker", "border policy"]),
    why: "Where borders are closing, Scripture cuts through politics with a simple commandment to love the foreigner and to do justice.",
    anchors: [
      { ref: "Zechariah 7:10", text: bible("Zechariah 7:10") },
      { ref: "Isaiah 1:17", text: bible("Isaiah 1:17") },
      { ref: "Matthew 25:35", text: bible("Matthew 25:35 | I was a … took Me in") },
    ],
    prompts: [
      "Pray for those waiting at fences and tents tonight, that they would not despair.",
      "Pray for patience and humanity in the officers processing them.",
      "Pray for the believers welcoming, and the ones tempted to fear the welcoming.",
      "Pray for the legislators to have clearer minds and kinder hearts.",
    ],
  },
];

/* ── THE GOSPEL & THE NATIONS ───────────────────────────────────── */
const SUB_GOSPEL: SubTopic[] = [
  {
    id: "gospel-revival",
    match: re(["revival", "mass baptism", "baptiz*", "thousands came to Christ", "evangeli*", "great commission"]),
    why: "When the Spirit moves and crowds turn, Scripture rejoices over one sinner who repents, and asks for more labourers for the harvest.",
    anchors: [
      { ref: "Luke 15:10", text: bible("Luke 15:10 | I tell … who repents") },
      { ref: "Acts 2:41", text: bible("Acts 2:41") },
      { ref: "Matthew 9:38", text: bible("Matthew 9:38") },
    ],
    prompts: [
      "Thank the Father, by name, for each one written into the Lamb's book today.",
      "Pray for the new believers to find a local church.",
      "Pray for the workers, that exhaustion would not steal the joy.",
      "Pray for the Lord to send more labourers right behind them.",
    ],
  },
  {
    id: "gospel-bible-translation",
    match: re(["bible translation", "scripture translation", "new testament published", "first translation", "scripture access"]),
    why: "When the Word reaches a new tongue, Scripture rejoices that every nation will hear in their own language. Pentecost is still happening.",
    anchors: [
      { ref: "Acts 2:11", text: bible("Acts 2:11 | ^we hear … own tongues") },
      { ref: "Revelation 7:9", text: bible("Revelation 7:9 | ^a multitude || from every … the Lamb") },
      { ref: "Isaiah 55:11", text: bible("Isaiah 55:11 | ^so My word … Me empty") },
    ],
    prompts: [
      "Thank the Lord for the translators and their decades of unseen work.",
      "Pray for safe distribution where the law forbids it.",
      "Pray for the first readers, that one chapter would be enough to begin.",
      "Pray for the rest of the languages still waiting.",
    ],
  },
  {
    id: "gospel-unreached",
    match: re(["unreached", "frontier mission", "people group", "previously closed", "underground church"]),
    why: "Where the Gospel has not yet been named, Scripture asks the Lord of the harvest for labourers and for the doors only He can open.",
    anchors: [
      { ref: "Matthew 9:37–38", text: bible("Matthew 9:37-38 | The harvest … His harvest") },
      { ref: "Romans 10:14–15", text: bible("Romans 10:14-15 | And how can they hear … preach unless they are sent") },
      { ref: "Acts 16:9", text: bible("Acts 16:9 | Come over … help us") },
    ],
    prompts: [
      "Pray, by name if you know one, for an unreached people group.",
      "Pray for the believers whose neighbours have never heard the Name once.",
      "Pray for the senders, that churches would let go of their best.",
      "Pray that the Lord would set His own appointments in that place this week.",
    ],
  },
];

/* ── PEACE OF JERUSALEM / ISRAEL ────────────────────────────────── */
const SUB_ISRAEL: SubTopic[] = [
  {
    id: "isr-hostages",
    match: re(["hostage*", "captive*", "abduct*", "kidnap*"]),
    why: "When sons and daughters are held, Scripture remembers prisoners as if chained with them, and prays for their return.",
    anchors: [
      { ref: "Hebrews 13:3", text: bible("Hebrews 13:3") },
      { ref: "Psalm 126:1", text: bible("Psalm 126:1") },
      { ref: "Isaiah 49:25", text: bible("Isaiah 49:25 | I will … your children") },
    ],
    prompts: [
      "Pray for each hostage by name where you can.",
      "Pray for the families holding photos by the door.",
      "Pray for the negotiators to have wisdom that fits no headline.",
      "Pray for Christ to be known by the hostages and the captors alike.",
    ],
  },
  {
    id: "isr-civilians",
    match: re(["civilian", "gaza", "rafah", "tel aviv", "west bank", "ramallah", "settler", "displaced"]),
    why: "Where civilians on every side bleed, Scripture asks the Prince of Peace to break down the dividing wall and make the two one.",
    anchors: [
      { ref: "Ephesians 2:14", text: bible("Ephesians 2:14") },
      { ref: "Psalm 122:6", text: bible("Psalm 122:6") },
      { ref: "Romans 12:18", text: bible("Romans 12:18") },
    ],
    prompts: [
      "Pray for Israeli civilians under threat.",
      "Pray for Palestinian civilians under threat.",
      "Pray for Arab and Jewish believers, that they would witness one Body to a watching land.",
      "Pray for the Prince of Peace to break the wall that politics cannot.",
    ],
  },
  {
    id: "isr-gospel",
    match: re(["messianic", "arab christian", "palestinian christian", "house church", "believer"]),
    why: "Where Jewish and Gentile believers worship together, Scripture says the mystery of Christ is openly displayed, so pray for them.",
    anchors: [
      { ref: "Romans 10:1", text: bible("Romans 10:1") },
      { ref: "Ephesians 3:6", text: bible("Ephesians 3:6") },
      { ref: "Acts 1:8", text: bible("Acts 1:8 | ^you will be … of the earth") },
    ],
    prompts: [
      "Pray for courage and peace for the believers in Jerusalem and across the land.",
      "Pray for shared tables where Arab and Jewish believers eat together.",
      "Pray for Jewish men and women coming to know their Messiah this week.",
      "Pray for Arab Christians, that they would not be invisible in either narrative.",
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
  "war-airstrike": "Under fire",
  "war-casualties": "The bereaved",
  "war-hostage": "Hostages",
  "war-soldiers": "Soldiers",
  "war-civilians": "Civilians caught in conflict",
  "war-coup": "Power changing by force",
  "persec-arrest": "Believers in prison",
  "persec-church-attack": "Attack on the church",
  "persec-blasphemy-law": "Laws against the Gospel",
  "persec-pastor": "Shepherd taken",
  "leaders-election": "Election",
  "leaders-corruption": "Corruption exposed",
  "leaders-sanctions": "Economic pressure between nations",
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
  "disaster-storm": "Storm",
  "traf-children": "Children trafficked",
  "traf-women": "Women trafficked",
  "ref-sea": "At sea",
  "ref-camp": "In the camps",
  "ref-border": "At the border",
  "gospel-revival": "Revival",
  "gospel-bible-translation": "Word in a new tongue",
  "gospel-unreached": "Among the unreached",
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
      if (s.match.test(hay)) {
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
