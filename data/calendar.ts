// ─── The liturgical calendar ─────────────────────────────────
// The shape of the Christian year, held ecumenically (the moments
// every faithful tradition recognizes — Advent through Christ the
// King — with light scripture + prayer prompts that point to Christ.
//
// Date math (Easter is movable; everything else hangs off it) lives
// in lib/calendar.ts. This file is just the names, themes, colors,
// and prompts.

import quotations from "@/data/quotes/data-calendar.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export type SeasonId =
  | "advent"
  | "christmas"
  | "epiphany"
  | "ordinary-pre-lent"
  | "lent"
  | "holy-week"
  | "easter"
  | "pentecost-season" // Pentecost + the week after
  | "ordinary-after-pentecost";

export type Season = {
  id: SeasonId;
  name: string;
  tagline: string;
  /** The dominant Christian-tradition color for this season. */
  color: "purple" | "white" | "green" | "red" | "rose" | "gold";
  /** Hex used in UI accents — we map back to flame/ink in components. */
  accent: string;
  /** A one-paragraph description for the /calendar page. */
  about: string;
  /** A central scripture for the season. */
  scripture: { ref: string; text: string };
  /** Three short prayer prompts. */
  pray: string[];
  /** Practical practices for the season. */
  practices: string[];
};

export const SEASONS: Record<SeasonId, Season> = {
  advent: {
    id: "advent",
    name: "Advent",
    tagline: "The Church waits for the coming of Christ.",
    color: "purple",
    accent: "#7c3aed",
    about:
      "Advent is four weeks of watching. The Church remembers how Israel waited for Messiah, and she waits herself for His return. It is a quiet, expectant, hopeful season, not yet Christmas and not yet ordinary time. Each week one more candle is lit.",
    scripture: {
      ref: "Isaiah 9:2",
      text: bible("Isaiah 9:2"),
    },
    pray: [
      "Come, Lord Jesus, and keep me hungry for Your return, not just Your blessings.",
      "Show me what to put down so my hands are free to receive Your Son.",
      "Father, where I have grown numb to the wonder, give me back the longing.",
    ],
    practices: [
      "Light a candle each Sunday at home; read a prophecy of Christ's coming.",
      "Keep one small Advent fast (a meal, a screen, or a comfort) to feel the longing.",
      "Read Isaiah 7, 9, 11, and 40 across the four weeks.",
    ],
  },
  christmas: {
    id: "christmas",
    name: "Christmastide",
    tagline: "The Church celebrates the birth of Jesus.",
    color: "white",
    accent: "#f59e0b",
    about:
      "Christmastide is the twelve days from Christmas Day to Epiphany. The Word became flesh and dwelt among us, and the angels are still singing somewhere over Bethlehem, so we feast.",
    scripture: {
      ref: "John 1:14",
      text: bible("John 1:14"),
    },
    pray: [
      "Father, thank You that You did not stay far. You came near.",
      "Jesus, You took on a body. Teach me to honor mine and others'.",
      "Spirit, fill our homes with the joy of Bethlehem this week.",
    ],
    practices: [
      "Read John 1 aloud on Christmas Day.",
      "Sing hymns and carols at home; the carols teach the faith like a catechism.",
      "Give to a believer or family who has less. The shepherds were poor.",
    ],
  },
  epiphany: {
    id: "epiphany",
    name: "Epiphany",
    tagline: "Christ is shown to the nations.",
    color: "white",
    accent: "#0ea5e9",
    about:
      "Epiphany is Jan 6 and the weeks after it. The Magi arrive, Gentile kings coming before the Jewish King, as a sign that this Savior is for every tribe and tongue. Through the season the Church meditates on the manifestation of Christ to the world.",
    scripture: {
      ref: "Matthew 2:11",
      text: bible("Matthew 2:11"),
    },
    pray: [
      "Lord, draw nations to Yourself, and use my small life as a star.",
      "What gift are You asking me to bring You this year?",
      "Open my eyes to see Your glory in places I'd dismissed.",
    ],
    practices: [
      "Pray for an unreached people group this week.",
      "Open the Nations rotation and adopt one country to carry all year.",
      "Bless your home: chalk 20 + C + M + B + (year) above the door, asking Christ to keep your household.",
    ],
  },
  "ordinary-pre-lent": {
    id: "ordinary-pre-lent",
    name: "Ordinary Time (winter)",
    tagline: "The Church follows the life and teaching of Jesus.",
    color: "green",
    accent: "#16a34a",
    about:
      "These are the unhurried weeks between Epiphany and Ash Wednesday. This is not a low season, because it is where most of life is lived. Christ grew, ate, and walked the long road in 'ordinary' time too.",
    scripture: {
      ref: "Galatians 6:9",
      text: bible("Galatians 6:9"),
    },
    pray: [
      "Father, give me a long obedience in the same direction.",
      "Where I'm waiting for the 'big' season, teach me to love this one.",
      "Make me faithful in the small, hidden things.",
    ],
    practices: [
      "Pick one discipline and walk it daily through the season.",
      "Read straight through one Gospel without rushing.",
      "Eat a slow meal once a week; thank Him out loud.",
    ],
  },
  lent: {
    id: "lent",
    name: "Lent",
    tagline: "Forty days of prayer, fasting and repentance.",
    color: "purple",
    accent: "#7c3aed",
    about:
      "Lent runs from Ash Wednesday to Holy Saturday, forty days that mirror Christ's time in the wilderness. The Church fasts, prays, gives, and repents her way back to the cross. None of this earns anything; it prepares us to receive everything.",
    scripture: {
      ref: "Joel 2:12",
      text: bible("Joel 2:12"),
    },
    pray: [
      "Father, what have I let creep into the throne of my heart? Show me.",
      "Where I am rich, make me hungry. Where I am hungry, fill me.",
      "Search me, O God. I want to come to Easter clean.",
    ],
    practices: [
      "Choose one fast (food, screens, a comfort) and one extra prayer time.",
      "Walk through the Forgiveness practice for someone you've held a debt against.",
      "Give to a believer in need; do not let the right hand know what the left is doing.",
    ],
  },
  "holy-week": {
    id: "holy-week",
    name: "Holy Week",
    tagline: "The Church remembers the last week of Jesus's life.",
    color: "red",
    accent: "#b91c1c",
    about:
      "Holy Week runs from Palm Sunday through Holy Saturday, the most consequential week in human history. Read the Gospels' passion narratives day by day, eat a Seder if you can, and keep a silent vigil on Saturday.",
    scripture: {
      ref: "John 13:1",
      text: bible("John 13:1 | Having loved … very end"),
    },
    pray: [
      "Jesus, walk me through this week. Do not let me look away from the cross.",
      "Father, what would You crucify in me this week?",
      "Lord, on Holy Saturday I will wait. I trust You in the dark.",
    ],
    practices: [
      "Read Matthew 21–27 across the week, a portion a day.",
      "Maundy Thursday: take the Lord's Supper at home if you cannot at church.",
      "Good Friday: keep a black fast, with only bread and water until sundown.",
    ],
  },
  easter: {
    id: "easter",
    name: "Eastertide",
    tagline: "The Church celebrates the resurrection.",
    color: "gold",
    accent: "#f59e0b",
    about:
      "Eastertide is the fifty days from Easter Sunday to Pentecost. It is the longest feast in the Christian year, longer even than Lent. We sing 'alleluia' loudly because the tomb is still empty.",
    scripture: {
      ref: "1 Corinthians 15:20",
      text: bible("1 Corinthians 15:20"),
    },
    pray: [
      "Lord Jesus, You are alive. Make me alive with You today.",
      "Father, where I'm still buried in old shame, roll the stone away.",
      "Spirit of the risen Christ, fill this fifty-day feast.",
    ],
    practices: [
      "Sing 'Christ the Lord Is Risen Today' at home through the season.",
      "Feast and break every Lenten fast, because the Bridegroom is back.",
      "Tell one unbelieving friend, in plain words, what the resurrection means.",
    ],
  },
  "pentecost-season": {
    id: "pentecost-season",
    name: "Pentecost",
    tagline: "The Church remembers the coming of the Holy Spirit.",
    color: "red",
    accent: "#dc2626",
    about:
      "Fifty days after Easter the Spirit fell, and the Church was born from tongues of fire. We pray for fresh fire, for power to witness, and for the gospel to run to every tongue.",
    scripture: {
      ref: "Acts 2:17",
      text: bible("Acts 2:17 | In the … all people"),
    },
    pray: [
      "Come, Holy Spirit. Fall on Your Church again.",
      "Give me power to witness today, in plain words, right here in my neighborhood.",
      "Lord, multiply Your Body across every tongue and tribe.",
    ],
    practices: [
      "Pray for the unreached today: open Pray for the nations.",
      "Read Acts 2 and ask the Father for boldness.",
      "Lay hands on a brother or sister; pray for their gift to be stirred.",
    ],
  },
  "ordinary-after-pentecost": {
    id: "ordinary-after-pentecost",
    name: "Ordinary Time",
    tagline: "The Church follows the life and teaching of Jesus.",
    color: "green",
    accent: "#16a34a",
    about:
      "This is the long green season after Pentecost. It opens with Trinity Sunday, closes with Christ the King, and covers most of the year. Here the Spirit grows fruit through small, daily obedience.",
    scripture: {
      ref: "Galatians 5:22-23",
      text: bible("Galatians 5:22-23 | But the … self-control"),
    },
    pray: [
      "Father, grow the fruit in me, even if it comes slowly, and especially if it does.",
      "Make me a faithful disciple in the unseen places.",
      "Use me where I am, not where I think I should be.",
    ],
    practices: [
      "Set or revise your Rule of Life for this stretch.",
      "Take a Fruit-of-the-Spirit check; ask the Lord which He's growing in you.",
      "Disciple one person, in your home or city, for the rest of this season.",
    ],
  },
};

/** Major fixed and movable feasts the global Church honors. */
export type FeastId =
  | "christmas-eve"
  | "christmas"
  | "epiphany-day"
  | "ash-wednesday"
  | "palm-sunday"
  | "maundy-thursday"
  | "good-friday"
  | "holy-saturday"
  | "easter-day"
  | "ascension"
  | "pentecost-day"
  | "trinity-sunday"
  | "all-saints"
  | "christ-the-king";

export type Feast = {
  id: FeastId;
  name: string;
  tagline: string;
  scripture: { ref: string; text: string };
  /** Which season this feast belongs inside. */
  season: SeasonId;
};

export const FEASTS: Record<FeastId, Feast> = {
  "christmas-eve": {
    id: "christmas-eve",
    name: "Christmas Eve",
    tagline: "The evening before Christmas Day.",
    scripture: {
      ref: "Luke 2:10-11",
      text: bible("Luke 2:10-11 | Do not … the Lord"),
    },
    season: "advent",
  },
  christmas: {
    id: "christmas",
    name: "Christmas Day",
    tagline: "The birth of Jesus.",
    scripture: {
      ref: "John 1:14",
      text: bible("John 1:14 | The Word … among us"),
    },
    season: "christmas",
  },
  "epiphany-day": {
    id: "epiphany-day",
    name: "Epiphany",
    tagline: "Christ is shown to the nations.",
    scripture: {
      ref: "Matthew 2:1-2",
      text: bible("Matthew 2:1-2 | Magi from … worship Him"),
    },
    season: "epiphany",
  },
  "ash-wednesday": {
    id: "ash-wednesday",
    name: "Ash Wednesday",
    tagline: "The first day of Lent.",
    scripture: {
      ref: "Genesis 3:19",
      text: bible("Genesis 3:19 | For dust … shall return"),
    },
    season: "lent",
  },
  "palm-sunday": {
    id: "palm-sunday",
    name: "Palm Sunday",
    tagline: "Jesus enters Jerusalem.",
    scripture: {
      ref: "Matthew 21:9",
      text: bible("Matthew 21:9 | Hosanna to … the Lord"),
    },
    season: "holy-week",
  },
  "maundy-thursday": {
    id: "maundy-thursday",
    name: "Maundy Thursday",
    tagline: "The Last Supper.",
    scripture: {
      ref: "John 13:34",
      text: bible("John 13:34"),
    },
    season: "holy-week",
  },
  "good-friday": {
    id: "good-friday",
    name: "Good Friday",
    tagline: "The death of Jesus.",
    scripture: {
      ref: "John 19:30",
      text: bible("John 19:30"),
    },
    season: "holy-week",
  },
  "holy-saturday": {
    id: "holy-saturday",
    name: "Holy Saturday",
    tagline: "Jesus lies in the tomb.",
    scripture: {
      ref: "Psalm 130:1",
      text: bible("Psalm 130:1"),
    },
    season: "holy-week",
  },
  "easter-day": {
    id: "easter-day",
    name: "Easter Sunday",
    tagline: "The resurrection of Jesus.",
    scripture: {
      ref: "Matthew 28:6",
      text: bible("Matthew 28:6"),
    },
    season: "easter",
  },
  ascension: {
    id: "ascension",
    name: "Ascension Day",
    tagline: "Jesus returns to the Father.",
    scripture: {
      ref: "Acts 1:9",
      text: bible("Acts 1:9"),
    },
    season: "easter",
  },
  "pentecost-day": {
    id: "pentecost-day",
    name: "Pentecost Sunday",
    tagline: "The Holy Spirit comes to the Church.",
    scripture: {
      ref: "Acts 2:4",
      text: bible("Acts 2:4"),
    },
    season: "pentecost-season",
  },
  "trinity-sunday": {
    id: "trinity-sunday",
    name: "Trinity Sunday",
    tagline: "Father, Son and Holy Spirit.",
    scripture: {
      ref: "Matthew 28:19",
      text: bible("Matthew 28:19"),
    },
    season: "ordinary-after-pentecost",
  },
  "all-saints": {
    id: "all-saints",
    name: "All Saints' Day",
    tagline: "The Church remembers all the saints.",
    scripture: {
      ref: "Hebrews 12:1",
      text: bible("Hebrews 12:1"),
    },
    season: "ordinary-after-pentecost",
  },
  "christ-the-king": {
    id: "christ-the-king",
    name: "Christ the King",
    tagline: "The last Sunday of the Church's year.",
    scripture: {
      ref: "Philippians 2:10-11",
      text: bible("Philippians 2:10-11 | ^at the … should bow || and every … is Lord"),
    },
    season: "ordinary-after-pentecost",
  },
};
