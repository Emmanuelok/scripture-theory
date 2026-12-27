// Spiritual disciplines — the historic practices believers across centuries

import quotations from "@/data/quotes/data-resources-disciplines.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

// have used to make space for the Spirit to form Christ in them. None of
// these earn anything; all of them prepare the soil.

export type Discipline = {
  slug: string;
  name: string;
  oneLine: string;
  why: string;
  start: string[]; // small starter practices
  scriptures: { ref: string; text: string }[];
};

export const DISCIPLINES: Discipline[] = [
  {
    slug: "scripture",
    name: "Scripture & meditation",
    oneLine: "Living in God's Word until it makes its home in you.",
    why:
      "The Word of God is the most direct way the Spirit speaks. Reading it daily, slowly and prayerfully, is the central discipline that anchors all the others.",
    start: [
      "Read one chapter of John each morning for 30 days.",
      "After reading, choose one verse to carry with you and repeat it silently four times during the day.",
      "End the week by writing in a notebook what the Lord has been saying to you.",
    ],
    scriptures: [
      { ref: "Psalm 1:2", text: bible("Psalm 1:2") },
      { ref: "Joshua 1:8", text: bible("Joshua 1:8 | This Book … and night") },
      { ref: "Colossians 3:16", text: bible("Colossians 3:16 | Let the … Christ richly") },
    ],
  },
  {
    slug: "prayer",
    name: "Prayer",
    oneLine: "Speaking to the Father and listening to Him, the breath of the Christian life.",
    why:
      "Prayer is first of all about being with God, and only after that about getting answers. Jesus prayed constantly: in private, at meals, in the garden and on the cross.",
    start: [
      "Set a fixed time each day, even if it is only five minutes, and keep it.",
      "Pray the Lord's Prayer slowly, phrase by phrase, before you ask for anything.",
      "Keep a short list of names you're praying for. Mark them when you pray.",
    ],
    scriptures: [
      { ref: "1 Thessalonians 5:17", text: "Pray without ceasing." },
      { ref: "Matthew 6:6", text: bible("Matthew 6:6 | But when … is unseen") },
      { ref: "Philippians 4:6", text: bible("Philippians 4:6") },
    ],
  },
  {
    slug: "fasting",
    name: "Fasting",
    oneLine: "Saying no to food (for a time) so the soul learns to hunger for God.",
    why:
      "Fasting is the discipline of letting the body's hunger remind the soul of what it really needs. Jesus assumed His disciples would fast (Matthew 6:16, 'when you fast').",
    start: [
      "Skip one meal a week and use that hour for prayer.",
      "Try a 24-hour fast (sunset to sunset) on a chosen day. Drink water; pray when hunger comes.",
      "Fast not as a hunger-strike at God but as a posture of dependence on Him.",
    ],
    scriptures: [
      { ref: "Matthew 6:16–18", text: bible("Matthew 6:16-18 | When you … the hypocrites || And your … reward you") },
      { ref: "Isaiah 58:6", text: bible("Isaiah 58:6 | Isn’t this … the yoke") },
      { ref: "Acts 13:2–3", text: bible("Acts 13:2 | While they … Spirit said") },
    ],
  },
  {
    slug: "sabbath",
    name: "Sabbath rest",
    oneLine: "Trusting God enough to stop for one day in seven.",
    why:
      "Sabbath is rooted in creation and renewed in Christ. It is the weekly confession that the world goes on without us because God upholds it.",
    start: [
      "Pick one day a week, and on that day don't earn money, do laundry or catch up on email.",
      "Worship with the gathered Church. Then rest, eat, walk, read, sleep, play.",
      "Plan ahead by preparing meals on Saturday so Sunday can be true rest.",
    ],
    scriptures: [
      { ref: "Genesis 2:2–3", text: bible("Genesis 2:2-3 | And by … sanctified it") },
      { ref: "Mark 2:27–28", text: bible("Mark 2:27-28 | The Sabbath was … of the Sabbath") },
      { ref: "Hebrews 4:9–10", text: bible("Hebrews 4:9") },
    ],
  },
  {
    slug: "solitude-silence",
    name: "Solitude & silence",
    oneLine: "Being alone with God and quiet enough to hear Him.",
    why:
      "Jesus regularly withdrew to lonely places to pray. In a noise-saturated age, solitude is harder and more necessary than ever.",
    start: [
      "Take 15 minutes a day without your phone, music or anyone else's words.",
      "Sit quietly. Pray the Jesus Prayer: 'Lord Jesus Christ, Son of God, have mercy on me, a sinner.'",
      "Once a quarter, take a half-day or full day of solitude with the Lord.",
    ],
    scriptures: [
      { ref: "Mark 1:35", text: bible("Mark 1:35") },
      { ref: "Psalm 46:10", text: bible("Psalm 46:10 | Be still … am God") },
      { ref: "Isaiah 30:15", text: bible("Isaiah 30:15 | By repentance … quiet confidence") },
    ],
  },
  {
    slug: "confession",
    name: "Confession",
    oneLine: "Bringing sin into the light, before God and a trusted brother or sister.",
    why:
      "Sin that stays hidden grows, while sin that is confessed dies. Confession is the doorway to ongoing freedom and to close accountability.",
    start: [
      "Confess your sins to God specifically each evening, not in vague generalities.",
      "Find one trusted same-gender believer to whom you can confess the persistent ones.",
      "Pray James 5:16 over your friendship: confess and pray for one another, that you may be healed.",
    ],
    scriptures: [
      { ref: "1 John 1:9", text: bible("1 John 1:9") },
      { ref: "James 5:16", text: bible("James 5:16 | Therefore confess … be healed") },
      { ref: "Psalm 32:5", text: bible("Psalm 32:5 | Then I … my iniquity || and You … my sin") },
    ],
  },
  {
    slug: "generosity",
    name: "Generosity",
    oneLine: "Letting go of money so it does not own you.",
    why:
      "Jesus spoke about money more than nearly anything else. Generosity is the practice that keeps wealth from becoming a god.",
    start: [
      "Start giving a regular percentage, and increase it once a year.",
      "Give first and quickly, not from what is left at the end of the month.",
      "Practice secret generosity (Matt 6:3–4) with one gift this week that no one will know about.",
    ],
    scriptures: [
      { ref: "Acts 20:35", text: bible("Acts 20:35 | It is more … to receive") },
      { ref: "2 Corinthians 9:7", text: bible("2 Corinthians 9:7") },
      { ref: "Matthew 6:21", text: bible("Matthew 6:21") },
    ],
  },
  {
    slug: "service",
    name: "Service",
    oneLine: "Putting on the towel and washing others' feet, in ways big and small.",
    why:
      "Jesus served, and those who follow Him serve too. Service breaks pride and shapes the heart for the Kingdom.",
    start: [
      "Find one ongoing way to serve in your local church, even if it is something small.",
      "Pick one neighbor, widow or struggling family and serve them quietly for a season.",
      "Ask each morning: 'Lord, who is mine to serve today?'",
    ],
    scriptures: [
      { ref: "John 13:14–15", text: bible("John 13:14-15") },
      { ref: "Galatians 5:13", text: bible("Galatians 5:13 | Rather, serve … in love") },
      { ref: "Mark 10:45", text: bible("Mark 10:45") },
    ],
  },
];
