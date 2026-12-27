import quotations from "@/data/quotes/data-first-hearers.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

/* ──────────────────────────────────────────────────────────────────
   Whose words a book is, and who first heard it, in the book's own words.
   A book that does not say is not here: we add no guess of ours.
────────────────────────────────────────────────────────────────── */

const say = (reference: string, words: string) => ({ reference, words });

export const FIRST_HEARERS: Record<string, { reference: string; words: string }> = {
  deuteronomy: say("Deuteronomy 1:1", bible("Deuteronomy 1:1 | These are … wilderness")),
  nehemiah: say("Nehemiah 1:1", bible("Nehemiah 1:1 | These are … Hacaliah")),
  proverbs: say("Proverbs 1:1", bible("Proverbs 1:1 | These are … Israel")),
  ecclesiastes: say("Ecclesiastes 1:1", bible("Ecclesiastes 1:1 | These are … Jerusalem")),
  songofsongs: say("Song of Solomon 1:1", bible("Song of Solomon 1:1")),
  isaiah: say("Isaiah 1:1", bible("Isaiah 1:1")),
  jeremiah: say("Jeremiah 1:2", bible("Jeremiah 1:2 | The word … Judah")),
  ezekiel: say("Ezekiel 2:3", bible("Ezekiel 2:3 | I am sending … rebelled against Me")),
  hosea: say("Hosea 1:1", bible("Hosea 1:1")),
  joel: say("Joel 1:2", bible("Joel 1:2 | Hear this … the land")),
  amos: say("Amos 1:1", bible("Amos 1:1 | These are … the earthquake")),
  obadiah: say("Obadiah 1:1", bible("Obadiah 1:1 | This is the vision … Edom")),
  jonah: say("Jonah 1:2", bible("Jonah 1:2 | Get up! … against it")),
  micah: say("Micah 1:1", bible("Micah 1:1 | This is … Jerusalem")),
  nahum: say("Nahum 1:1", bible("Nahum 1:1 | This is … Elkoshite")),
  habakkuk: say("Habakkuk 1:1", bible("Habakkuk 1:1 | This is … vision")),
  zephaniah: say("Zephaniah 1:1", bible("Zephaniah 1:1 | This is … Judah")),
  haggai: say("Haggai 1:1", bible("Haggai 1:1 | the word … high priest")),
  zechariah: say("Zechariah 1:1", bible("Zechariah 1:1 | the word … Iddo")),
  malachi: say("Malachi 1:1", bible("Malachi 1:1 | This is … Malachi")),
  luke: say("Luke 1:3", bible("Luke 1:3 | it seemed … Theophilus")),
  john: say("John 20:31", bible("John 20:31 | these are written … the Son of God")),
  acts: say("Acts 1:1", bible("Acts 1:1 | In my first … to teach")),
  romans: say("Romans 1:7", bible("Romans 1:7 | To all … saints")),
  "1corinthians": say("1 Corinthians 1:2", bible("1 Corinthians 1:2 | To the church … ours")),
  "2corinthians": say("2 Corinthians 1:1", bible("2 Corinthians 1:1 | To the church … Achaia")),
  galatians: say("Galatians 1:2", bible("Galatians 1:2 | To the churches … Galatia")),
  ephesians: say("Ephesians 1:1", bible("Ephesians 1:1 | To the saints … Christ Jesus")),
  philippians: say("Philippians 1:1", bible("Philippians 1:1 | To all … deacons")),
  colossians: say("Colossians 1:2", bible("Colossians 1:2 | To the saints … Colossae")),
  "1thessalonians": say("1 Thessalonians 1:1", bible("1 Thessalonians 1:1 | To the church … Jesus Christ")),
  "2thessalonians": say("2 Thessalonians 1:1", bible("2 Thessalonians 1:1 | To the church … Jesus Christ")),
  "1timothy": say("1 Timothy 1:2", bible("1 Timothy 1:2 | To Timothy … the faith")),
  "2timothy": say("2 Timothy 1:2", bible("2 Timothy 1:2 | To Timothy … child")),
  titus: say("Titus 1:4", bible("Titus 1:4 | To Titus … faith")),
  philemon: say("Philemon 1:1", bible("Philemon 1:1 | To Philemon … fellow worker")),
  james: say("James 1:1", bible("James 1:1 | To the twelve … Dispersion")),
  "1peter": say("1 Peter 1:1", bible("1 Peter 1:1 | To the elect … Bithynia")),
  "2peter": say("2 Peter 1:1", bible("2 Peter 1:1 | To those … as ours")),
  "1john": say("1 John 5:13", bible("1 John 5:13 | I have written … Son of God")),
  "2john": say("2 John 1:1", bible("2 John 1:1 | To the chosen … in the truth")),
  "3john": say("3 John 1:1", bible("3 John 1:1 | To the beloved … in the truth")),
  jude: say("Jude 1:1", bible("Jude 1:1 | To those … Jesus Christ")),
  revelation: say("Revelation 1:4", bible("Revelation 1:4 | To the seven … Asia")),
};
