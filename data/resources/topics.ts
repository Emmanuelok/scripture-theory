// Topical Scripture index — "What the Bible says about…"

import quotations from "@/data/quotes/data-resources-topics.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

// Every verse below is from the Berean Standard Bible (BSB, public domain).

export type TopicVerse = {
  ref: string;
  text: string;
};

export type Topic = {
  slug: string;
  title: string;
  category: "Heart" | "Relationships" | "Life" | "Trial" | "Doctrine" | "Mission";
  blurb: string;
  verses: TopicVerse[];
  cross?: string[]; // slugs of related topics
};

export const TOPICS: Topic[] = [
  // ─── HEART ───
  {
    slug: "anxiety",
    title: "Anxiety",
    category: "Heart",
    blurb: "Anxiety is not a moral failure, and it is something you can bring honestly to the Father.",
    verses: [
      { ref: "Philippians 4:6–7", text: bible("Philippians 4:6-7") },
      { ref: "1 Peter 5:7", text: bible("1 Peter 5:7") },
      { ref: "Matthew 6:34", text: bible("Matthew 6:34") },
      { ref: "Psalm 94:19", text: bible("Psalm 94:19") },
    ],
    cross: ["fear", "peace", "trust"],
  },
  {
    slug: "fear",
    title: "Fear",
    category: "Heart",
    blurb: "The most-repeated command in Scripture is some form of 'do not be afraid,' and it comes with the promise that He is with us.",
    verses: [
      { ref: "Isaiah 41:10", text: bible("Isaiah 41:10 | Do not … help you") },
      { ref: "2 Timothy 1:7", text: bible("2 Timothy 1:7") },
      { ref: "Psalm 27:1", text: bible("Psalm 27:1 | The LORD … I fear") },
      { ref: "1 John 4:18", text: bible("1 John 4:18 | There is … out fear") },
    ],
    cross: ["anxiety", "trust"],
  },
  {
    slug: "anger",
    title: "Anger",
    category: "Heart",
    blurb: "Anger is not always sin, but it is always dangerous. Bring it to God before it bears bitter fruit.",
    verses: [
      { ref: "Ephesians 4:26–27", text: bible("Ephesians 4:26-27") },
      { ref: "James 1:19–20", text: bible("James 1:19-20 | Everyone should … God desires") },
      { ref: "Proverbs 15:1", text: bible("Proverbs 15:1") },
    ],
  },
  {
    slug: "pride",
    title: "Pride",
    category: "Heart",
    blurb: "Pride is the root sin. God opposes it, but He gives His grace to the humble.",
    verses: [
      { ref: "James 4:6", text: bible("James 4:6 | God opposes … the humble") },
      { ref: "Proverbs 16:18", text: bible("Proverbs 16:18") },
      { ref: "1 Peter 5:5–6", text: bible("1 Peter 5:5-6 | And all … one another || Humble yourselves … exalt you") },
    ],
  },
  {
    slug: "doubt",
    title: "Doubt",
    category: "Heart",
    blurb: "The opposite of faith is unbelief rather than doubt, and Jesus welcomes honest questions.",
    verses: [
      { ref: "Mark 9:24", text: bible("Mark 9:24") },
      { ref: "Matthew 28:17", text: bible("Matthew 28:17") },
      { ref: "James 1:5–6", text: bible("James 1:5-6 | Now if … ask God || But he … without doubting") },
    ],
  },
  {
    slug: "temptation",
    title: "Temptation",
    category: "Heart",
    blurb: "Being tempted is not a sin. There is always a way of escape, and Christ Himself was tempted.",
    verses: [
      { ref: "1 Corinthians 10:13", text: bible("1 Corinthians 10:13 | No temptation … an escape") },
      { ref: "Hebrews 4:15–16", text: bible("Hebrews 4:15-16 | For we … with confidence") },
      { ref: "James 1:13–15", text: bible("James 1:13 | When tempted … by evil") },
    ],
  },
  {
    slug: "guilt",
    title: "Guilt & shame",
    category: "Heart",
    blurb: "Guilt rightly leads us to confession; shame, if held, accuses us beyond the cross. Christ has carried both.",
    verses: [
      { ref: "Romans 8:1", text: bible("Romans 8:1") },
      { ref: "Psalm 32:5", text: bible("Psalm 32:5 | Then I acknowledged … of my sin") },
      { ref: "Isaiah 1:18", text: bible("Isaiah 1:18 | Come now … reason together || Though your … as snow") },
    ],
  },
  {
    slug: "hope",
    title: "Hope",
    category: "Heart",
    blurb: "Christian hope is different from optimism. It is a confident expectation in the God who keeps His promises.",
    verses: [
      { ref: "Romans 15:13", text: bible("Romans 15:13") },
      { ref: "Hebrews 6:19", text: bible("Hebrews 6:19 | We have … and secure") },
      { ref: "Lamentations 3:21–23", text: bible("Lamentations 3:21-23 | Yet I call … not consumed || They are … every morning") },
    ],
  },
  {
    slug: "joy",
    title: "Joy",
    category: "Heart",
    blurb: "Christian joy does not depend on the absence of pain. It comes from the abiding presence of the Lord.",
    verses: [
      { ref: "Philippians 4:4", text: bible("Philippians 4:4") },
      { ref: "Psalm 16:11", text: bible("Psalm 16:11 | You will … right hand") },
      { ref: "Nehemiah 8:10", text: bible("Nehemiah 8:10 | ^the joy … your strength") },
      { ref: "John 15:11", text: bible("John 15:11") },
    ],
  },

  // ─── RELATIONSHIPS ───
  {
    slug: "love",
    title: "Love",
    category: "Relationships",
    blurb: "Christian love is not a feeling. It means laying down your life for another, as Christ did.",
    verses: [
      { ref: "1 John 4:7–10", text: bible("1 John 4:7-9 | Beloved, let … from God || This is … through Him") },
      { ref: "1 Corinthians 13:4–7", text: bible("1 Corinthians 13:4-7 | Love is … not proud || It bears … all things") },
      { ref: "John 13:34–35", text: bible("John 13:34-35") },
    ],
  },
  {
    slug: "forgiveness",
    title: "Forgiveness",
    category: "Relationships",
    blurb: "Forgiveness is the air the forgiven breathe, and to refuse it is to choke ourselves.",
    verses: [
      { ref: "Ephesians 4:32", text: bible("Ephesians 4:32") },
      { ref: "Matthew 18:21–22", text: bible("Matthew 18:21-22") },
      { ref: "Colossians 3:13", text: bible("Colossians 3:13 | Bear with … and forgive || Forgive as … forgave you") },
    ],
  },
  {
    slug: "marriage",
    title: "Marriage",
    category: "Relationships",
    blurb: "Marriage is a covenant before God and a picture, however imperfect, of Christ and His Church.",
    verses: [
      { ref: "Genesis 2:24", text: bible("Genesis 2:24") },
      { ref: "Ephesians 5:25", text: bible("Ephesians 5:25") },
      { ref: "1 Corinthians 13:7", text: bible("1 Corinthians 13:7") },
      { ref: "Malachi 2:16", text: bible("Malachi 2:16 | For I hate … of Israel") },
    ],
  },
  {
    slug: "children",
    title: "Children & parenting",
    category: "Relationships",
    blurb: "Children are a gift and parents are stewards. We are to raise them in the Lord, not under our wrath.",
    verses: [
      { ref: "Psalm 127:3", text: bible("Psalm 127:3") },
      { ref: "Deuteronomy 6:6–7", text: bible("Deuteronomy 6:6-7 | These words … the road") },
      { ref: "Ephesians 6:4", text: bible("Ephesians 6:4") },
    ],
  },
  {
    slug: "friendship",
    title: "Friendship",
    category: "Relationships",
    blurb: "A true friend stays through things that would make any audience leave, and Christ is the truest friend of all.",
    verses: [
      { ref: "Proverbs 17:17", text: bible("Proverbs 17:17") },
      { ref: "Proverbs 27:17", text: bible("Proverbs 27:17") },
      { ref: "John 15:13–15", text: bible("John 15:13-15 | Greater love … his friends || But I have … to you") },
    ],
  },

  // ─── LIFE ───
  {
    slug: "work",
    title: "Work",
    category: "Life",
    blurb: "Work itself is not the curse, but fruitless work is. For the Christian, work is worship done with our hands.",
    verses: [
      { ref: "Colossians 3:23–24", text: bible("Colossians 3:23-24") },
      { ref: "2 Thessalonians 3:10", text: bible("2 Thessalonians 3:10 | If anyone … not eat") },
      { ref: "Proverbs 16:3", text: bible("Proverbs 16:3") },
    ],
  },
  {
    slug: "money",
    title: "Money & possessions",
    category: "Life",
    blurb: "Money is a tool, not a master. It all belongs to the Lord, and we only manage it for a short time.",
    verses: [
      { ref: "1 Timothy 6:10", text: bible("1 Timothy 6:10 | For the … of evil") },
      { ref: "Matthew 6:19–21", text: bible("Matthew 6:19-21 | Do not … on earth || But store … in heaven || For where … be also") },
      { ref: "Hebrews 13:5", text: bible("Hebrews 13:5") },
      { ref: "Proverbs 22:9", text: bible("Proverbs 22:9") },
    ],
  },
  {
    slug: "patience",
    title: "Patience",
    category: "Life",
    blurb: "Patience is the slow fruit of the Spirit, grown in the soil of trial.",
    verses: [
      { ref: "James 1:2–4", text: bible("James 1:2-4 | Consider it … its work") },
      { ref: "Romans 12:12", text: bible("Romans 12:12") },
      { ref: "Galatians 5:22–23", text: bible("Galatians 5:22-23 | But the … self-control") },
    ],
  },
  {
    slug: "speech",
    title: "Speech & the tongue",
    category: "Life",
    blurb: "The tongue steers the whole of life like a rudder, so watch it carefully.",
    verses: [
      { ref: "James 3:5–6", text: bible("James 3:5") },
      { ref: "Ephesians 4:29", text: bible("Ephesians 4:29") },
      { ref: "Proverbs 18:21", text: bible("Proverbs 18:21") },
    ],
  },

  // ─── TRIAL ───
  {
    slug: "suffering",
    title: "Suffering",
    category: "Trial",
    blurb: "Suffering does not mean God is absent. Christ Himself suffered, and we suffer with Him now for the glory that lies ahead.",
    verses: [
      { ref: "Romans 8:18", text: bible("Romans 8:18") },
      { ref: "2 Corinthians 1:3–4", text: bible("2 Corinthians 1:3-4 | Blessed be … our troubles") },
      { ref: "1 Peter 4:12–13", text: bible("1 Peter 4:12-13 | Beloved, do … upon you || But rejoice … of Christ") },
    ],
  },
  {
    slug: "grief",
    title: "Grief",
    category: "Trial",
    blurb: "Christians grieve, but not as those who have no hope. Jesus wept at the grave of His friend.",
    verses: [
      { ref: "1 Thessalonians 4:13–14", text: bible("1 Thessalonians 4:13 | ^we do not … be uninformed || so that … without hope") },
      { ref: "John 11:35", text: "Jesus wept." },
      { ref: "Psalm 34:18", text: bible("Psalm 34:18") },
      { ref: "Revelation 21:4", text: bible("Revelation 21:4 | He will … or pain") },
    ],
  },
  {
    slug: "sickness",
    title: "Sickness",
    category: "Trial",
    blurb: "He is the God who heals, sometimes in this life and always in the end.",
    verses: [
      { ref: "James 5:14–15", text: bible("James 5:14-15 | Is any … is sick") },
      { ref: "Psalm 103:2–3", text: bible("Psalm 103:2-3") },
      { ref: "Isaiah 53:5", text: bible("Isaiah 53:5 | But He … our transgressions || and by … are healed") },
    ],
  },
  {
    slug: "loneliness",
    title: "Loneliness",
    category: "Trial",
    blurb: "Loneliness is real but not final. Christ promised His presence to the end of the age.",
    verses: [
      { ref: "Matthew 28:20", text: bible("Matthew 28:20 | And surely … the age") },
      { ref: "Hebrews 13:5", text: bible("Hebrews 13:5 | Never will … forsake you") },
      { ref: "Psalm 68:6", text: bible("Psalm 68:6 | God settles … in families") },
    ],
  },

  // ─── DOCTRINE ───
  {
    slug: "salvation",
    title: "Salvation",
    category: "Doctrine",
    blurb: "Salvation is the work of God from start to finish, received by faith in Jesus.",
    verses: [
      { ref: "Ephesians 2:8–9", text: bible("Ephesians 2:8-9") },
      { ref: "John 3:16", text: bible("John 3:16") },
      { ref: "Romans 10:9", text: bible("Romans 10:9") },
      { ref: "Acts 4:12", text: bible("Acts 4:12") },
    ],
  },
  {
    slug: "trinity",
    title: "Trinity",
    category: "Doctrine",
    blurb: "There is one God, eternally existing in three persons: Father, Son, and Holy Spirit.",
    verses: [
      { ref: "Matthew 28:19", text: bible("Matthew 28:19") },
      { ref: "2 Corinthians 13:14", text: bible("2 Corinthians 13:14") },
      { ref: "Deuteronomy 6:4", text: bible("Deuteronomy 6:4") },
      { ref: "John 1:1", text: bible("John 1:1") },
    ],
  },
  {
    slug: "holy-spirit",
    title: "Holy Spirit",
    category: "Doctrine",
    blurb: "The Spirit is God Himself. He comforts, teaches, and seals us, and He is the down payment of the glory to come.",
    verses: [
      { ref: "John 14:16–17", text: bible("John 14:16-17 | And I will … of truth") },
      { ref: "Romans 8:14", text: bible("Romans 8:14") },
      { ref: "Galatians 5:22–23", text: bible("Galatians 5:22-23 | But the … self-control") },
      { ref: "Ephesians 1:13–14", text: bible("Ephesians 1:13-14 | ^you were … our inheritance") },
    ],
  },
  {
    slug: "cross",
    title: "The Cross",
    category: "Doctrine",
    blurb: "The cross is where God's love met God's justice in the body of Christ.",
    verses: [
      { ref: "1 Corinthians 1:18", text: bible("1 Corinthians 1:18") },
      { ref: "Galatians 6:14", text: bible("Galatians 6:14 | But as … Jesus Christ") },
      { ref: "Colossians 2:14", text: bible("Colossians 2:14") },
    ],
  },
  {
    slug: "resurrection",
    title: "Resurrection",
    category: "Doctrine",
    blurb: "The empty tomb is the hinge of history. If He is risen, everything is different.",
    verses: [
      { ref: "1 Corinthians 15:20–22", text: bible("1 Corinthians 15:20-22 | But Christ … fallen asleep || For as … made alive") },
      { ref: "John 11:25–26", text: bible("John 11:25-26 | Jesus said … never die") },
      { ref: "Romans 6:4", text: bible("Romans 6:4") },
    ],
  },
  {
    slug: "heaven",
    title: "Heaven & the new creation",
    category: "Doctrine",
    blurb: "The Christian hope is not a disembodied soul drifting away but a new heaven and new earth.",
    verses: [
      { ref: "Revelation 21:1–4", text: bible("Revelation 21:1-4 | Then I … new earth || and God … their eyes") },
      { ref: "John 14:2–3", text: bible("John 14:2") },
      { ref: "2 Peter 3:13", text: bible("2 Peter 3:13") },
    ],
  },
  {
    slug: "second-coming",
    title: "The return of Christ",
    category: "Doctrine",
    blurb: "He came once in humility and will come again in glory, so live ready for His return.",
    verses: [
      { ref: "Acts 1:11", text: bible("Acts 1:11 | This same Jesus … go into heaven") },
      { ref: "1 Thessalonians 4:16–17", text: bible("1 Thessalonians 4:16 | For the … of God") },
      { ref: "Matthew 24:42", text: bible("Matthew 24:42") },
    ],
  },

  // ─── MISSION ───
  {
    slug: "evangelism",
    title: "Evangelism",
    category: "Mission",
    blurb: "Every believer is sent, and the Gospel is not ours to keep.",
    verses: [
      { ref: "Matthew 28:18–20", text: bible("Matthew 28:18-19 | All authority … all nations") },
      { ref: "Acts 1:8", text: bible("Acts 1:8 | ^you will be … of the earth") },
      { ref: "Romans 10:14–15", text: bible("Romans 10:14") },
    ],
  },
  {
    slug: "justice",
    title: "Justice & the poor",
    category: "Mission",
    blurb: "True religion visits the orphan, the widow, and the stranger, and the Lord is listening for them.",
    verses: [
      { ref: "Micah 6:8", text: bible("Micah 6:8") },
      { ref: "James 1:27", text: bible("James 1:27") },
      { ref: "Isaiah 1:17", text: bible("Isaiah 1:17") },
    ],
  },
  {
    slug: "unity",
    title: "Unity of the Church",
    category: "Mission",
    blurb: "Jesus prayed that we would be one, and division among us wounds our witness.",
    verses: [
      { ref: "John 17:20–23", text: bible("John 17:21 | that all … sent Me") },
      { ref: "Ephesians 4:3–6", text: bible("Ephesians 4:3-6 | ^with diligence … one Spirit || one Lord … of all") },
      { ref: "1 Corinthians 1:10", text: bible("1 Corinthians 1:10 | I appeal … agree together") },
    ],
  },

  // ─── HEART (additions) ───
  {
    slug: "peace",
    title: "Peace",
    category: "Heart",
    blurb: "Peace is not the absence of a storm but the presence of the One who sleeps in the boat.",
    verses: [
      { ref: "John 14:27", text: bible("John 14:27") },
      { ref: "Isaiah 26:3", text: bible("Isaiah 26:3") },
      { ref: "Romans 5:1", text: bible("Romans 5:1") },
      { ref: "Colossians 3:15", text: bible("Colossians 3:15") },
      { ref: "Philippians 4:7", text: bible("Philippians 4:7") },
    ],
    cross: ["anxiety", "fear", "trust"],
  },
  {
    slug: "trust",
    title: "Trust",
    category: "Heart",
    blurb: "Trust does not mean having no questions. It means choosing to lean on God anyway.",
    verses: [
      { ref: "Proverbs 3:5–6", text: bible("Proverbs 3:5-6") },
      { ref: "Psalm 56:3", text: bible("Psalm 56:3") },
      { ref: "Isaiah 41:10", text: bible("Isaiah 41:10") },
      { ref: "Jeremiah 17:7–8", text: bible("Jeremiah 17:7-8 | But blessed … the stream") },
      { ref: "Psalm 37:5", text: bible("Psalm 37:5") },
    ],
    cross: ["faith", "peace", "anxiety"],
  },
  {
    slug: "humility",
    title: "Humility",
    category: "Heart",
    blurb: "Humility is the mind of Christ, who emptied Himself.",
    verses: [
      { ref: "Philippians 2:5–7", text: bible("Philippians 2:5-7 | Let this … of God || but emptied … a servant") },
      { ref: "James 4:6", text: bible("James 4:6 | God opposes … the humble") },
      { ref: "1 Peter 5:6", text: bible("1 Peter 5:6") },
      { ref: "Micah 6:8", text: bible("Micah 6:8 | And what … your God") },
      { ref: "Matthew 23:12", text: bible("Matthew 23:12") },
    ],
    cross: ["pride"],
  },
  {
    slug: "contentment",
    title: "Contentment",
    category: "Heart",
    blurb: "Contentment is something you learn rather than stumble into, as Paul says.",
    verses: [
      { ref: "Philippians 4:11–13", text: bible("Philippians 4:11-13 | ^I have … to abound || I can do … me strength") },
      { ref: "1 Timothy 6:6–8", text: bible("1 Timothy 6:6-8 | ^godliness with … great gain || But if … with these") },
      { ref: "Hebrews 13:5", text: bible("Hebrews 13:5") },
      { ref: "Psalm 23:1", text: bible("Psalm 23:1") },
    ],
    cross: ["money", "envy"],
  },
  {
    slug: "discouragement",
    title: "Discouragement",
    category: "Heart",
    blurb: "When your soul tells you to give up, the Word tells you not to.",
    verses: [
      { ref: "Joshua 1:9", text: bible("Joshua 1:9") },
      { ref: "Galatians 6:9", text: bible("Galatians 6:9") },
      { ref: "2 Corinthians 4:16–18", text: bible("2 Corinthians 4:16") },
      { ref: "Psalm 42:11", text: bible("Psalm 42:11 | Why are … praise Him") },
      { ref: "Isaiah 40:31", text: bible("Isaiah 40:31 | But those … like eagles") },
    ],
    cross: ["hope", "depression", "burnout"],
  },
  {
    slug: "bitterness",
    title: "Bitterness",
    category: "Heart",
    blurb: "Bitterness is a root that poisons everything if it is left alone.",
    verses: [
      { ref: "Hebrews 12:15", text: bible("Hebrews 12:15") },
      { ref: "Ephesians 4:31–32", text: bible("Ephesians 4:31-32") },
      { ref: "James 3:14", text: bible("James 3:14") },
    ],
    cross: ["forgiveness", "anger"],
  },
  {
    slug: "lust",
    title: "Lust",
    category: "Heart",
    blurb: "Lust is the wrong kind of fire, and here is what the Word says about putting it out.",
    verses: [
      { ref: "Matthew 5:28", text: bible("Matthew 5:28") },
      { ref: "1 Corinthians 6:18–20", text: bible("1 Corinthians 6:18-20 | Flee from sexual immorality || You are … your body") },
      { ref: "Romans 13:14", text: bible("Romans 13:14") },
      { ref: "Job 31:1", text: bible("Job 31:1") },
      { ref: "2 Timothy 2:22", text: bible("2 Timothy 2:22") },
    ],
    cross: ["temptation"],
  },
  {
    slug: "envy",
    title: "Envy & jealousy",
    category: "Heart",
    blurb: "Envy is an old wound that goes back to Cain, and Christ heals our habit of comparison.",
    verses: [
      { ref: "Proverbs 14:30", text: bible("Proverbs 14:30") },
      { ref: "James 3:16", text: bible("James 3:16") },
      { ref: "Galatians 5:26", text: bible("Galatians 5:26") },
      { ref: "1 Corinthians 13:4", text: bible("1 Corinthians 13:4") },
    ],
    cross: ["pride", "contentment"],
  },

  // ─── RELATIONSHIPS (additions) ───
  {
    slug: "singleness",
    title: "Singleness",
    category: "Relationships",
    blurb: "Singleness is not a holding pattern but a vocation in its own right, and Paul calls it a gift.",
    verses: [
      { ref: "1 Corinthians 7:7–8", text: bible("1 Corinthians 7:7-8 | I wish … has that || Now to … as I am") },
      { ref: "1 Corinthians 7:32–34", text: bible("1 Corinthians 7:32 | The unmarried man … please the Lord") },
      { ref: "Isaiah 56:4–5", text: bible("Isaiah 56:5") },
      { ref: "Matthew 19:11–12", text: bible("Matthew 19:11-12 | Not everyone … been given || The one … accept it") },
    ],
    cross: ["loneliness", "marriage"],
  },
  {
    slug: "conflict",
    title: "Conflict",
    category: "Relationships",
    blurb: "This is how the New Testament teaches the Church to handle offense: directly, in love, and one step at a time.",
    verses: [
      { ref: "Matthew 18:15–17", text: bible("Matthew 18:15") },
      { ref: "Romans 12:18", text: bible("Romans 12:18") },
      { ref: "Ephesians 4:26–27", text: bible("Ephesians 4:26-27") },
      { ref: "James 1:19", text: bible("James 1:19 | Everyone should … to anger") },
      { ref: "Proverbs 15:1", text: bible("Proverbs 15:1") },
    ],
    cross: ["anger", "forgiveness", "reconciliation"],
  },
  {
    slug: "hospitality",
    title: "Hospitality",
    category: "Relationships",
    blurb: "An open table and an open home are a mark of the Church in the New Testament.",
    verses: [
      { ref: "Hebrews 13:2", text: bible("Hebrews 13:2") },
      { ref: "Romans 12:13", text: bible("Romans 12:13") },
      { ref: "1 Peter 4:9", text: bible("1 Peter 4:9") },
      { ref: "Luke 14:13–14", text: bible("Luke 14:13-14 | But when … be blessed") },
    ],
    cross: ["generosity"],
  },
  {
    slug: "reconciliation",
    title: "Reconciliation",
    category: "Relationships",
    blurb: "Reconciliation is the Father's heart and the Son's work, and now it is ours to carry.",
    verses: [
      { ref: "2 Corinthians 5:18–20", text: bible("2 Corinthians 5:18-20 | All this … of reconciliation || Therefore we … for Christ") },
      { ref: "Matthew 5:23–24", text: bible("Matthew 5:23-24") },
      { ref: "Colossians 1:20", text: bible("Colossians 1:20") },
    ],
    cross: ["forgiveness", "conflict"],
  },

  // ─── LIFE (additions) ───
  {
    slug: "wisdom",
    title: "Wisdom",
    category: "Life",
    blurb: "Wisdom begins with the fear of the Lord. It is found in His Word, and God gives it to those who ask.",
    verses: [
      { ref: "James 1:5", text: bible("James 1:5") },
      { ref: "Proverbs 9:10", text: bible("Proverbs 9:10") },
      { ref: "1 Corinthians 1:30", text: bible("1 Corinthians 1:30") },
      { ref: "Colossians 2:3", text: bible("Colossians 2:3") },
      { ref: "Proverbs 4:7", text: bible("Proverbs 4:7") },
    ],
    cross: ["decisions"],
  },
  {
    slug: "decisions",
    title: "Decisions & guidance",
    category: "Life",
    blurb: "He does lead us, and though He has not promised a stadium light, He has given us a lamp.",
    verses: [
      { ref: "Psalm 119:105", text: bible("Psalm 119:105") },
      { ref: "Proverbs 3:5–6", text: bible("Proverbs 3:5-6") },
      { ref: "Isaiah 30:21", text: bible("Isaiah 30:21") },
      { ref: "James 1:5", text: bible("James 1:5") },
      { ref: "Psalm 32:8", text: bible("Psalm 32:8") },
    ],
    cross: ["wisdom", "trust"],
  },
  {
    slug: "self-control",
    title: "Self-control",
    category: "Life",
    blurb: "Self-control is a fruit of the Spirit. It comes from His strength growing in you, not from your own.",
    verses: [
      { ref: "Galatians 5:22–23", text: bible("Galatians 5:22-23 | But the … self-control") },
      { ref: "2 Timothy 1:7", text: bible("2 Timothy 1:7") },
      { ref: "1 Corinthians 9:25–27", text: bible("1 Corinthians 9:25-27 | Everyone who … strict discipline || No, I discipline … my slave") },
      { ref: "Proverbs 25:28", text: bible("Proverbs 25:28") },
      { ref: "Titus 2:11–12", text: bible("Titus 2:11-12 | For the … present age") },
    ],
    cross: ["temptation", "lust"],
  },
  {
    slug: "aging",
    title: "Aging",
    category: "Life",
    blurb: "Gray hair is a crown of glory when it is found in the way of righteousness.",
    verses: [
      { ref: "Proverbs 16:31", text: bible("Proverbs 16:31") },
      { ref: "Psalm 71:9, 18", text: bible("Psalm 71:9-18 | Do not … strength fails || Even when … forsake me") },
      { ref: "Isaiah 46:4", text: bible("Isaiah 46:4") },
      { ref: "2 Corinthians 4:16", text: bible("2 Corinthians 4:16") },
      { ref: "Psalm 92:14", text: bible("Psalm 92:14") },
    ],
  },
  {
    slug: "death-of-loved-one",
    title: "Death of a loved one",
    category: "Life",
    blurb: "Christians do grieve, but we do not grieve as those who have no hope.",
    verses: [
      { ref: "1 Thessalonians 4:13–14", text: bible("1 Thessalonians 4:13-14") },
      { ref: "John 11:25–26", text: bible("John 11:25-26 | I am the … never die") },
      { ref: "Revelation 21:4", text: bible("Revelation 21:4 | He will … or pain") },
      { ref: "Psalm 23:4", text: bible("Psalm 23:4 | Even though … with me") },
      { ref: "2 Corinthians 5:8", text: bible("2 Corinthians 5:8") },
    ],
    cross: ["grief", "hope", "resurrection"],
  },

  // ─── TRIAL (additions) ───
  {
    slug: "persecution",
    title: "Persecution",
    category: "Trial",
    blurb: "Christ promised that His followers would be persecuted. They do not bear it alone, and He calls them blessed.",
    verses: [
      { ref: "Matthew 5:10–12", text: bible("Matthew 5:10-12 | Blessed are … of heaven || Rejoice and … in heaven") },
      { ref: "2 Timothy 3:12", text: bible("2 Timothy 3:12") },
      { ref: "John 15:18–20", text: bible("John 15:18-20 | If the … Me first || No servant … as well") },
      { ref: "Romans 8:35–37", text: bible("Romans 8:35-37 | Who shall … of Christ || No, in … loved us") },
      { ref: "Hebrews 13:3", text: bible("Hebrews 13:3") },
    ],
    cross: ["suffering"],
  },
  {
    slug: "sleeplessness",
    title: "Sleeplessness",
    category: "Trial",
    blurb: "He gives sleep to His beloved, and when He does not, He gives Himself.",
    verses: [
      { ref: "Psalm 127:2", text: bible("Psalm 127:2") },
      { ref: "Psalm 4:8", text: bible("Psalm 4:8") },
      { ref: "Psalm 63:6", text: bible("Psalm 63:6") },
      { ref: "Psalm 121:3–4", text: bible("Psalm 121:3-4 | ^your Protector … nor sleep") },
      { ref: "Proverbs 3:24", text: bible("Proverbs 3:24") },
    ],
  },
  {
    slug: "depression",
    title: "Depression",
    category: "Trial",
    blurb: "The Psalms know depression by name. In the middle of it, the Spirit prays for us and the Lord meets us.",
    verses: [
      { ref: "Psalm 42:5", text: bible("Psalm 42:5") },
      { ref: "Psalm 34:18", text: bible("Psalm 34:18") },
      { ref: "2 Corinthians 1:8–9", text: bible("2 Corinthians 1:8-9 | We were … of life || in order … the dead") },
      { ref: "Lamentations 3:19–23", text: bible("Lamentations 3:19-23 | Remember my … the gall || Because of … Your faithfulness") },
      { ref: "1 Kings 19:5–7", text: bible("1 Kings 19:5") },
    ],
    cross: ["grief", "discouragement", "burnout"],
  },
  {
    slug: "when-god-is-silent",
    title: "When God seems silent",
    category: "Trial",
    blurb: "This is the hardest test of faith, and the Psalms show us how to pray through it.",
    verses: [
      { ref: "Psalm 13:1–2", text: bible("Psalm 13:1-2 | How long … each day") },
      { ref: "Psalm 22:1–2", text: bible("Psalm 22:1") },
      { ref: "Habakkuk 1:2–4", text: bible("Habakkuk 1:2") },
      { ref: "Isaiah 50:10", text: bible("Isaiah 50:10") },
      { ref: "Hebrews 13:5", text: bible("Hebrews 13:5 | ^God has … forsake you") },
    ],
    cross: ["doubt", "depression"],
  },
  {
    slug: "burnout",
    title: "Burnout",
    category: "Trial",
    blurb: "Even Elijah collapsed under a juniper tree, and the Lord did not rebuke him.",
    verses: [
      { ref: "Matthew 11:28–30", text: bible("Matthew 11:28-30") },
      { ref: "Exodus 33:14", text: bible("Exodus 33:14") },
      { ref: "Mark 6:31", text: bible("Mark 6:31 | And He … a while") },
      { ref: "Isaiah 40:29–31", text: bible("Isaiah 40:29-31 | He gives … and weary || But those … their strength") },
      { ref: "Psalm 23:2–3", text: bible("Psalm 23:2-3 | He makes … my soul") },
    ],
    cross: ["discouragement", "depression"],
  },

  // ─── DOCTRINE (additions) ───
  {
    slug: "father",
    title: "God the Father",
    category: "Doctrine",
    blurb: "The Father is the first Person of the Trinity, and the One Jesus taught us to address in every prayer.",
    verses: [
      { ref: "Matthew 6:9", text: bible("Matthew 6:9") },
      { ref: "1 John 3:1", text: bible("1 John 3:1 | Behold what … of God") },
      { ref: "Luke 15:20", text: bible("Luke 15:20") },
      { ref: "James 1:17", text: bible("James 1:17") },
      { ref: "Ephesians 1:3", text: bible("Ephesians 1:3") },
    ],
    cross: ["trinity"],
  },
  {
    slug: "creation",
    title: "Creation",
    category: "Doctrine",
    blurb: "All things were made by Him, through Him, and for Him, and God declared them very good.",
    verses: [
      { ref: "Genesis 1:1, 31", text: bible("Genesis 1:1-31 | In the … the earth || And God looked … very good") },
      { ref: "John 1:3", text: bible("John 1:3") },
      { ref: "Colossians 1:16", text: bible("Colossians 1:16 | For in … and invisible || All things … for Him") },
      { ref: "Psalm 19:1", text: bible("Psalm 19:1") },
      { ref: "Romans 1:20", text: bible("Romans 1:20 | God’s invisible … His workmanship") },
    ],
  },
  {
    slug: "prayer",
    title: "Prayer",
    category: "Doctrine",
    blurb: "Prayer is a child's plain, ongoing conversation with the Father, and He hears it.",
    verses: [
      { ref: "1 Thessalonians 5:17", text: "Pray without ceasing." },
      { ref: "Philippians 4:6", text: bible("Philippians 4:6") },
      { ref: "Matthew 7:7–8", text: bible("Matthew 7:7") },
      { ref: "James 5:16", text: bible("James 5:16 | The prayer … to prevail") },
      { ref: "Hebrews 4:16", text: bible("Hebrews 4:16") },
    ],
  },
  {
    slug: "faith",
    title: "Faith",
    category: "Doctrine",
    blurb: "Faith is confidence in what God has said, and the whole Christian life turns on it.",
    verses: [
      { ref: "Hebrews 11:1", text: bible("Hebrews 11:1") },
      { ref: "Hebrews 11:6", text: bible("Hebrews 11:6") },
      { ref: "Romans 10:17", text: bible("Romans 10:17") },
      { ref: "Ephesians 2:8–9", text: bible("Ephesians 2:8-9") },
      { ref: "Galatians 2:20", text: bible("Galatians 2:20 | I have … of God") },
    ],
    cross: ["trust", "salvation"],
  },
  {
    slug: "repentance",
    title: "Repentance",
    category: "Doctrine",
    blurb: "Repentance is not punishment but a turning home, and grace makes it joyful.",
    verses: [
      { ref: "Acts 3:19", text: bible("Acts 3:19-20 | Repent … presence of the Lord") },
      { ref: "2 Corinthians 7:10", text: bible("2 Corinthians 7:10") },
      { ref: "Luke 15:7", text: bible("Luke 15:7") },
      { ref: "1 John 1:9", text: bible("1 John 1:9") },
      { ref: "Joel 2:13", text: bible("Joel 2:13 | So rend … loving devotion") },
    ],
    cross: ["forgiveness"],
  },
  {
    slug: "sanctification",
    title: "Sanctification",
    category: "Doctrine",
    blurb: "Sanctification is the Spirit's slow and sure work of making us like Christ.",
    verses: [
      { ref: "1 Thessalonians 4:3", text: bible("1 Thessalonians 4:3 | For it … be holy") },
      { ref: "Philippians 2:12–13", text: bible("Philippians 2:12-13 | ^continue to … good purpose") },
      { ref: "2 Corinthians 3:18", text: bible("2 Corinthians 3:18") },
      { ref: "Romans 12:2", text: bible("Romans 12:2 | Do not … your mind") },
      { ref: "Hebrews 12:14", text: bible("Hebrews 12:14") },
    ],
    cross: ["holy-spirit"],
  },
  {
    slug: "church",
    title: "The Church",
    category: "Doctrine",
    blurb: "The Church is Christ's Body, both universal and local. He builds it, and it gathers for Him.",
    verses: [
      { ref: "Matthew 16:18", text: bible("Matthew 16:18") },
      { ref: "Acts 2:42", text: bible("Acts 2:42") },
      { ref: "Ephesians 5:25–27", text: bible("Ephesians 5:25-27 | Husbands, love … for her || and to … such blemish") },
      { ref: "Hebrews 10:24–25", text: bible("Hebrews 10:24-25 | And let … meeting together") },
      { ref: "1 Peter 2:9", text: bible("1 Peter 2:9 | But you … own possession") },
    ],
    cross: ["unity"],
  },

  // ─── MISSION (additions) ───
  {
    slug: "great-commission",
    title: "The Great Commission",
    category: "Mission",
    blurb: "This is Christ's last spoken word to His Church, and it stands as our marching order until He returns.",
    verses: [
      { ref: "Matthew 28:18–20", text: bible("Matthew 28:18-20 | All authority … the age") },
      { ref: "Mark 16:15", text: bible("Mark 16:15 | Go into … every creature") },
      { ref: "Acts 1:8", text: bible("Acts 1:8") },
      { ref: "Romans 10:14–15", text: bible("Romans 10:14") },
      { ref: "Revelation 7:9", text: bible("Revelation 7:9 | ^a multitude … before the Lamb") },
    ],
    cross: ["evangelism", "persecuted-church"],
  },
  {
    slug: "persecuted-church",
    title: "The persecuted Church",
    category: "Mission",
    blurb: "Remember them as if chained with them. Today 365 million believers live under high persecution.",
    verses: [
      { ref: "Hebrews 13:3", text: bible("Hebrews 13:3") },
      { ref: "Matthew 5:10–12", text: bible("Matthew 5:10-12 | Blessed are … of heaven || Rejoice and … in heaven") },
      { ref: "1 Corinthians 12:26", text: bible("1 Corinthians 12:26") },
      { ref: "Revelation 6:9–11", text: bible("Revelation 6:9 | I saw under … had upheld") },
      { ref: "2 Thessalonians 3:1–2", text: bible("2 Thessalonians 3:1-2 | ^pray for … in honor || And pray … evil men") },
    ],
    cross: ["persecution", "great-commission"],
  },
  {
    slug: "generosity",
    title: "Generosity",
    category: "Mission",
    blurb: "Open hands are a mark of the redeemed. The poor are God's particular concern.",
    verses: [
      { ref: "2 Corinthians 9:7", text: bible("2 Corinthians 9:7") },
      { ref: "Acts 20:35", text: bible("Acts 20:35 | ^remembering the … to receive") },
      { ref: "Proverbs 19:17", text: bible("Proverbs 19:17") },
      { ref: "Luke 6:38", text: bible("Luke 6:38 | Give, and … shaken together") },
      { ref: "1 Timothy 6:18–19", text: bible("1 Timothy 6:18") },
    ],
    cross: ["money"],
  },
  {
    slug: "discipleship",
    title: "Making disciples",
    category: "Mission",
    blurb: "The aim is not only converts but followers who are taught to obey everything Jesus commanded.",
    verses: [
      { ref: "Matthew 28:19–20", text: bible("Matthew 28:19-20 | Therefore go … commanded you") },
      { ref: "2 Timothy 2:2", text: bible("2 Timothy 2:2") },
      { ref: "Titus 2:3–5", text: bible("Titus 2:3-4 | Older women … teachers of good || In this … and children") },
      { ref: "1 Thessalonians 2:8", text: bible("1 Thessalonians 2:8") },
      { ref: "Acts 11:26", text: bible("Acts 11:26 | So for … of people") },
    ],
    cross: ["great-commission", "evangelism"],
  },
];

export const CATEGORIES = ["Heart", "Relationships", "Life", "Trial", "Doctrine", "Mission"] as const;
