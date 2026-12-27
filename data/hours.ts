// ─── The Daily Office ─────────────────────────────────────────

import quotations from "@/data/quotes/data-hours.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

// The "Daily Office" (Latin: opus Dei, "the work of God") is the practice of
// praying at fixed hours of the day. Rooted in Psalm 119:164 ("Seven times a
// day I praise You") and Acts 3:1 (Peter and John going up at "the hour of
// prayer"), it shaped Christian piety from the first centuries through every
// branch of the church.
//
// We offer four simple offices — Morning (Lauds), Midday (Sext), Evening
// (Vespers), and Night (Compline) — drawn from the historic forms and
// stripped of in-house jargon so any believer can pray them. Each office
// follows the same rhythm: opening, psalm, Scripture, canticle/prayer,
// the Lord's Prayer, blessing.

export type OfficeId = "morning" | "midday" | "evening" | "night";

export type OfficePart = {
  kind: "opening" | "psalm" | "scripture" | "canticle" | "prayer" | "lords-prayer" | "blessing";
  label: string;
  text: string;
  ref?: string;
};

export type Office = {
  id: OfficeId;
  name: string;
  altName: string;
  windowLabel: string; // "Pray at sunrise…"
  description: string;
  parts: OfficePart[];
};

const LORDS_PRAYER: OfficePart = {
  kind: "lords-prayer",
  label: "The Lord's Prayer",
  text:
    "Our Father, who art in heaven, hallowed be Thy name.\nThy kingdom come, Thy will be done, on earth as it is in heaven.\nGive us this day our daily bread; and forgive us our trespasses, as we forgive those who trespass against us.\nAnd lead us not into temptation, but deliver us from evil.\nFor Thine is the kingdom, and the power, and the glory, forever. Amen.",
  ref: "Matthew 6:9-13",
};

export const offices: Office[] = [
  {
    id: "morning",
    name: "Morning Prayer",
    altName: "Lauds",
    windowLabel: "First light to mid-morning",
    description:
      "Begin the day with God, giving Him your first thought before you reach for email, news, or food.",
    parts: [
      {
        kind: "opening",
        label: "Opening",
        text: bible("Psalm 51:15 in lines"),
        ref: "Psalm 51:15",
      },
      {
        kind: "psalm",
        label: "Psalm 95 (the Venite)",
        text:
          bible("Psalm 95:1-7 in lines | Come, let … His care"),
        ref: "Psalm 95:1-7",
      },
      {
        kind: "scripture",
        label: "Scripture",
        text:
          bible("Lamentations 3:22-23"),
        ref: "Lamentations 3:22-23",
      },
      {
        kind: "canticle",
        label: "Canticle — the Song of Zechariah",
        text:
          `${bible("Luke 1:68-69 in lines")}\n${bible("Luke 1:78-79 in lines")}`,
        ref: "Luke 1:68, 78-79",
      },
      {
        kind: "prayer",
        label: "Prayer of the morning",
        text:
          "Lord God, You have brought me to the beginning of this day. Defend me by Your mighty power; let me fall into no sin, neither run into any kind of danger; but that all my doings, being ordered by Your governance, may be righteous in Your sight; through Jesus Christ my Lord. Amen.",
      },
      LORDS_PRAYER,
      {
        kind: "blessing",
        label: "Going out",
        text:
          "The grace of our Lord Jesus Christ, and the love of God, and the fellowship of the Holy Spirit, be with me this day. Amen.",
        ref: "2 Corinthians 13:14",
      },
    ],
  },
  {
    id: "midday",
    name: "Midday Prayer",
    altName: "Sext",
    windowLabel: "Late morning to early afternoon",
    description:
      "Take a short pause in the middle of the day's work to lift your eyes. Three minutes is enough.",
    parts: [
      {
        kind: "opening",
        label: "Opening",
        text:
          bible("Psalm 121:1-2 in lines"),
        ref: "Psalm 121:1-2",
      },
      {
        kind: "psalm",
        label: "Psalm 67",
        text:
          bible("Psalm 67:1-4 in lines | May God … the earth"),
        ref: "Psalm 67:1-4",
      },
      {
        kind: "scripture",
        label: "Scripture",
        text:
          bible("1 Corinthians 10:31 | ^whatever you … of God"),
        ref: "1 Corinthians 10:31",
      },
      {
        kind: "prayer",
        label: "Prayer at noon",
        text:
          "Almighty Savior, who at noonday called Your servant Saint Paul to be an apostle to the Gentiles: I pray You to illumine the world with the radiance of Your glory, that all nations may come and worship You; who lives and reigns forever and ever. Amen.",
      },
      LORDS_PRAYER,
      {
        kind: "blessing",
        label: "Returning to the work",
        text:
          "Prosper, O Lord, the work of my hands; prosper, O Lord, my work. Amen.",
        ref: "Psalm 90:17",
      },
    ],
  },
  {
    id: "evening",
    name: "Evening Prayer",
    altName: "Vespers",
    windowLabel: "Late afternoon to early evening",
    description:
      "As the lamps are lit and the day's work is laid down, let your thanksgiving rise like incense.",
    parts: [
      {
        kind: "opening",
        label: "Opening",
        text:
          bible("Psalm 141:2 in lines"),
        ref: "Psalm 141:2",
      },
      {
        kind: "psalm",
        label: "Psalm 27",
        text:
          `${bible("Psalm 27:1 in lines")}\n${bible("Psalm 27:4 in lines")}\n${bible("Psalm 27:14 in lines")}`,
        ref: "Psalm 27:1, 4, 14",
      },
      {
        kind: "scripture",
        label: "Scripture",
        text:
          bible("1 Thessalonians 5:23-24"),
        ref: "1 Thessalonians 5:23-24",
      },
      {
        kind: "canticle",
        label: "Canticle — the Magnificat",
        text:
          bible("Luke 1:46-53 in lines | My soul … His servant || He has … away empty"),
        ref: "Luke 1:46-53",
      },
      {
        kind: "prayer",
        label: "Prayer of the evening",
        text:
          "Lord, You have called Your servants to ventures of which we cannot see the ending, by paths as yet untrodden, through perils unknown. Give us faith to go out with good courage, not knowing where we go, but only that Your hand is leading us and Your love supporting us; through Jesus Christ our Lord. Amen.",
      },
      LORDS_PRAYER,
      {
        kind: "blessing",
        label: "Going to rest",
        text:
          "May the Lord grant us a peaceful evening and a perfect end. Amen.",
      },
    ],
  },
  {
    id: "night",
    name: "Night Prayer",
    altName: "Compline",
    windowLabel: "Before sleep",
    description:
      "Give the day back to God, confess your sins, and lie down to sleep trusting Him.",
    parts: [
      {
        kind: "opening",
        label: "Opening",
        text:
          "The Lord almighty grant me a quiet night and peace at the last. Amen.",
      },
      {
        kind: "prayer",
        label: "Confession",
        text:
          "Almighty God, our heavenly Father, I have sinned against You, through my own fault, in thought, and word, and deed, in what I have done, and in what I have left undone. For the sake of Your Son Jesus Christ, have mercy on me, forgive me my sins, and bring me to everlasting life; through Jesus Christ my Lord. Amen.",
      },
      {
        kind: "psalm",
        label: "Psalm 91",
        text:
          `${bible("Psalm 91:1-5 in lines")}\n${bible("Psalm 91:9-11 in lines")}`,
        ref: "Psalm 91:1-5, 9-11",
      },
      {
        kind: "scripture",
        label: "Scripture",
        text:
          bible("1 Peter 5:8-9 | Be sober … in your faith"),
        ref: "1 Peter 5:8-9",
      },
      {
        kind: "canticle",
        label: "Canticle — the Song of Simeon (Nunc Dimittis)",
        text:
          bible("Luke 2:29-32 in lines"),
        ref: "Luke 2:29-32",
      },
      {
        kind: "prayer",
        label: "Prayer at the close of day",
        text:
          "Keep watch, dear Lord, with those who work, or watch, or weep this night, and give Your angels charge over those who sleep. Tend the sick, Lord Christ; give rest to the weary, bless the dying, soothe the suffering, pity the afflicted, shield the joyous; and all for Your love's sake. Amen.",
      },
      LORDS_PRAYER,
      {
        kind: "blessing",
        label: "Into His hands",
        text:
          bible("Psalm 31:5"),
        ref: "Psalm 31:5",
      },
    ],
  },
];

export function whichOfficeNow(date = new Date()): OfficeId {
  const h = date.getHours();
  if (h < 11) return "morning";
  if (h < 15) return "midday";
  if (h < 21) return "evening";
  return "night";
}

export const officeIntro = {
  title: "Seven times a day I praise You.",
  body: [
    "From the earliest centuries, Christians have stopped their work several times a day to turn the heart toward God. The Psalms shaped these hours; the Apostles kept them (Acts 3:1, 10:9). They became the Daily Office, an unhurried and ancient pattern of prayer that lies beneath all the church's later ways of praying.",
    "Most believers today have never been shown this way of praying, so here are four short offices for morning, midday, evening, and night. Each is built from Scripture, with an opening, a psalm, a reading, a canticle, a prayer, the Lord's Prayer, and a blessing. None of it requires a clergyman, a building, or even a Bible at hand, and each office can be prayed in five minutes.",
    "These prayers are not magic, and they are not a way of earning God's favor. They are the trellis on which the Spirit grows the vine of a prayerful life.",
  ],
};
