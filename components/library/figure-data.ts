/* Content for the labelled figures, kept apart from the (client-only) drawings so the
   server-rendered pages can list the same entries in plain text beneath each figure. */

import quotations from "@/data/quotes/components-library-figure-data.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


// ─── The Twelve ────────────────────────────────────────────────
// Each entry carries the name, the trade or background where Scripture gives
// one, and tradition about how the apostle ended.

export type Apostle = {
  id: string;
  name: string;
  also?: string;
  background: string;
  endTradition: string;
  ref: string;
};

export const TWELVE: Apostle[] = [
  { id: "peter",      name: "Peter",     also: "Simon · Cephas",         background: "Fisherman of Bethsaida; brother of Andrew.", endTradition: "Crucified upside-down in Rome under Nero, by tradition.", ref: "John 1:42" },
  { id: "andrew",     name: "Andrew",                                    background: "Fisherman; the first to bring his brother to Jesus.",  endTradition: "Crucified on an X-shaped cross at Patras, by tradition.",          ref: "John 1:40-42" },
  { id: "james-z",    name: "James (the Greater)", also: "son of Zebedee", background: "Fisherman; brother of John.",                          endTradition: "Beheaded by Herod Agrippa I; he was the first apostle to die for Christ.", ref: "Acts 12:1-2" },
  { id: "john",       name: "John",      also: "the beloved",              background: "Fisherman; brother of James; writer of the Fourth Gospel.", endTradition: "Exiled to Patmos under Domitian; died old at Ephesus.",            ref: "Revelation 1:9" },
  { id: "philip",     name: "Philip",                                    background: "From Bethsaida; brought Nathanael.",                    endTradition: "Martyred at Hierapolis in Phrygia, by tradition.",                 ref: "John 1:43-46" },
  { id: "bartholomew", name: "Bartholomew", also: "Nathanael",            background: `Of Cana in Galilee; "${bible("John 1:47 | a true Israelite … no deceit")}"`, endTradition: "Flayed and crucified in Armenia, by tradition.",                  ref: "John 1:47" },
  { id: "thomas",     name: "Thomas",    also: "the Twin (Didymus)",      background: "Loyal to the death (John 11:16); slow to believe without proof.", endTradition: "Carried the gospel to India; speared at Mylapore, by tradition.", ref: "John 20:24-29" },
  { id: "matthew",    name: "Matthew",   also: "Levi",                    background: "Tax collector at Capernaum; writer of the First Gospel.", endTradition: "Martyred; various traditions link him with Ethiopia and Persia.",            ref: "Matthew 9:9" },
  { id: "james-a",    name: "James (the Less)", also: "son of Alphaeus",  background: "The Gospels tell us little about him beyond his name.",          endTradition: "Stoned, by tradition; sometimes identified with the James of the Jerusalem church.", ref: "Mark 3:18" },
  { id: "thaddaeus",  name: "Thaddaeus", also: "Jude · Lebbaeus",         background: `Asked Jesus, '${bible("John 14:22 | ^why are … the world")}' (John 14:22)`, endTradition: "Martyred in Persia, by tradition.",                                  ref: "John 14:22" },
  { id: "simon-z",    name: "Simon",     also: "the Zealot",              background: "Of zealot background; the political extreme of the Twelve.", endTradition: "Martyred, by various traditions.",                                ref: "Luke 6:15" },
  { id: "judas",      name: "Judas Iscariot",                            background: "Keeper of the money bag; the betrayer.",                endTradition: "Hanged himself after returning the silver. Matthias was chosen in his place (Acts 1:26).", ref: "John 13:26-30" },
];

// ─── The Beatitudes (Matthew 5:3-10) ───────────────────────────
// The posture Jesus calls blessed, the promise He attaches to it, the verse
// in full, and a line of comment.

export type Beatitude = {
  num: number;
  posture: string;
  promise: string;
  scripture: string;
  /** The verse in full, and a line of comment — also listed on the page below the figure. */
  text: string;
  note: string;
};

export const BEATITUDES: Beatitude[] = [
  { num: 1, posture: "Poor in spirit",                promise: bible("Matthew 5:3 | for theirs … of heaven"),        scripture: "Matthew 5:3",
    text: bible("Matthew 5:3"),
    note: "The first word is for the bankrupt: not the religious achievers, but those who have nothing to bring." },
  { num: 2, posture: "Those who mourn",               promise: bible("Matthew 5:4 | for they … be comforted"),                scripture: "Matthew 5:4",
    text: bible("Matthew 5:4"),
    note: "This is not stoic calm above grief but lament that knows where to look, and the Comforter comes to meet it." },
  { num: 3, posture: "The meek",                      promise: bible("Matthew 5:5 | for they … the earth"),           scripture: "Matthew 5:5",
    text: bible("Matthew 5:5"),
    note: "Meekness is power under control, a strength that does not have to prove itself." },
  { num: 4, posture: "Hungry & thirsty for righteousness", promise: bible("Matthew 5:6 | for they … be filled"),            scripture: "Matthew 5:6",
    text: bible("Matthew 5:6"),
    note: "This means wanting God's right ordering of life more than food. Such hunger is itself a sign of life." },
  { num: 5, posture: "The merciful",                  promise: bible("Matthew 5:7 | for they … shown mercy"),                scripture: "Matthew 5:7",
    text: bible("Matthew 5:7"),
    note: "Those who have been forgiven forgive others, because the mercy they have received reshapes them." },
  { num: 6, posture: "The pure in heart",             promise: bible("Matthew 5:8 | for they … see God"),                     scripture: "Matthew 5:8",
    text: bible("Matthew 5:8"),
    note: "The pure in heart are undivided and single-eyed. Most of us are pure-ish, but Jesus blesses the pure." },
  { num: 7, posture: "The peacemakers",               promise: bible("Matthew 5:9 | for they … of God"),       scripture: "Matthew 5:9",
    text: bible("Matthew 5:9"),
    note: "These are peacemakers rather than peacekeepers: people who go into conflict carrying reconciliation." },
  { num: 8, posture: "Persecuted for righteousness",  promise: bible("Matthew 5:10 | for theirs … of heaven"),        scripture: "Matthew 5:10",
    text: bible("Matthew 5:10"),
    note: "The first and last beatitudes make the same promise: the kingdom itself." },
];

// ─── The Seven Last Words ──────────────────────────────────────
// The seven sayings of Jesus on the cross, in the traditional order: the
// one-word title, the saying, where it is recorded, the moment it was
// spoken, and a line of comment.

export type LastWord = {
  n: number;
  saying: string;
  fullText: string;
  ref: string;
  context: string;
  note: string;
};

export const LAST_WORDS: LastWord[] = [
  { n: 1, saying: "Forgiveness",  fullText: bible("Luke 23:34 | Father, forgive … are doing"),                  ref: "Luke 23:34",     context: "Spoken as the soldiers fasten Him to the wood.",
    note: "He prays for His killers while they are still killing Him." },
  { n: 2, saying: "Salvation",    fullText: bible("Luke 23:43 | Truly I … in Paradise"),                       ref: "Luke 23:43",     context: "To the dying thief who asked to be remembered.",
    note: "The first soul saved at the cross is a dying criminal who asked for mercy." },
  { n: 3, saying: "Relationship", fullText: bible("John 19:26-27 | Woman, here is your son || Here is your mother"),                                 ref: "John 19:26-27",  context: "Entrusting His mother to the beloved disciple.",
    note: "He provides for His mother before He goes." },
  { n: 4, saying: "Abandonment",  fullText: bible("Matthew 27:46 | My God, My God, why … forsaken Me"),                                       ref: "Matthew 27:46",  context: "The opening line of Psalm 22, the cry of utter darkness.",
    note: "He quotes Psalm 22, naming the darkness even from inside it." },
  { n: 5, saying: "Distress",     fullText: bible("John 19:28 | I am thirsty"),                                                                       ref: "John 19:28",     context: "Fulfilling Scripture even in dying agony.",
    note: "The Creator of every river is dry. He thirsts so we may drink." },
  { n: 6, saying: "Triumph",      fullText: bible("John 19:30 | It is finished"),                                                                 ref: "John 19:30",     context: "The Greek word is tetelestai, meaning paid in full. The work is done.",
    note: "Tetelestai was a merchant's word meaning paid in full. The work is done." },
  { n: 7, saying: "Reunion",      fullText: bible("Luke 23:46 | Father, into … My Spirit"),                                     ref: "Luke 23:46",     context: "His last word, as He hands Himself back to the Father in trust.",
    note: "His last word is a prayer of trust as He hands Himself back to the Father." },
];
