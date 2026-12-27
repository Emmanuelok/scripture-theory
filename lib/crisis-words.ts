/**
 * Notices plain words of suicide, self-harm, abuse or immediate danger in
 * what someone is typing, so a help line can be put in front of them.
 *
 * It runs in the browser on text that is already there. Nothing is sent,
 * saved or counted. It only looks for clear phrases: hymns, psalms and "die
 * to myself" must not set it off, and it will still miss things, which is why
 * the quiet version of the card is always on these pages.
 */

export type Concern = "life" | "harm";

const LIFE: RegExp[] = [
  // English
  /\bsuicid(e|al)\b/,
  /\bkill(ing)? (myself|himself|herself|themselves|themself)\b/,
  /\b(end|ending|ended) (my|it) (own )?(life|all)\b/,
  /\bt(ake|aking|ook) (my|his|her|their) own li(fe|ves)\b/,
  // Not "die to self", "die for Him" or "a father who is going to die".
  /\b(want(s|ed)?|wish(es|ed)?|wanting) to die\b(?! (to|for|daily|in christ|with christ)\b)/,
  /\bwanna die\b/,
  /\bwish (i|he|she) (was|were|had) (dead|never (been )?born)\b/,
  /\bbetter off (dead|without me)\b/,
  /\b(don'?t|do not|doesn'?t|no longer|never) want(s)? to (live|be alive|wake up|be here any ?more|go on living)\b/,
  /\bno (reason|point|point in|will) (to |in )?liv(e|ing)\b/,
  /\bcan'?t (go on|do this any ?more|live like this)\b/,
  /\bself.?harm(ing|ed)?\b/,
  /\b(cut|cutting|hurt|hurting|harm|harming|burn|burning) myself\b/,
  /\boverdos(e|ed|ing)\b/,
  // Spanish, Portuguese, French, Swahili, Hindi, Arabic, Chinese (accents are taken off first)
  /\bsuicid(io|arme|arse|arte|ar-me|er)\b/,
  /\b(quiero|quisiera) (morir|morirme|matarme)\b/,
  /\bno quiero (vivir|seguir viviendo)\b/,
  /\bquitarme la vida\b/,
  /\bquero (morrer|me matar|tirar a minha vida)\b/,
  /\bme matar\b/,
  /\bnao quero (mais )?viver\b/,
  /\b(veux|voudrais) (mourir|me tuer|me suicider|en finir)\b/,
  /\bme suicider\b/,
  /\bplus envie de vivre\b/,
  /\b(kujiua|nijiue|nataka kufa|sitaki kuishi)\b/,
  /आत्महत्या|मर(ना)? चाहत[ाी]|जीना नहीं चाहत[ाी]/,
  /انتحار|انتحر|أنتحر|(أريد|اريد|بدي|عايز) (أن )?(أموت|اموت)|لا (أريد|اريد) أن أعيش/,
  /自杀|自殺|想死|不想活|自残|自殘/,
];

const HARM: RegExp[] = [
  /\b(he|she|they|husband|wife|father|mother|dad|mum|mom|uncle|boyfriend|girlfriend|partner|pastor|boss|stepfather|stepdad)\b[^.!?\n]{0,40}\b(beats?|hits?|slaps?|kicks?|punches|chokes?|rapes?|raped|molests?|molested|abuses?|abused|threatens?|threatened) (me|my|us|her|him)\b/,
  /\b(beating|hitting|choking|raping|molesting|abusing|hurting|threatening) (me|us|my (child|children|kids?|son|daughter|sister|brother|mother))\b/,
  /\b(i was|i am|i'm|i've been|being|been|got|getting) (being )?(raped|molested|sexually (abused|assaulted)|abused|beaten|trafficked)\b/,
  /\b(touches|touched) me (where|when i|down there|sexually)\b/,
  /\b(sexual(ly)? (abuse|assault)(ed)?)\b/,
  /\b(threaten(s|ed|ing)?|wants?|going|trying|tried) to kill (me|us|her|him|my)\b/,
  /\b(i am|i'm|we are|we're) (in danger|not safe|unsafe|being followed)\b/,
  /\b(afraid|scared|terrified) to go home\b/,
  /\b(locked|trapped) me\b/,
  /\bwon'?t let me (leave|go home)\b/,
  /\bme (pega|golpea|viola|violo|maltrata|amenaza)\b/,
  /\bme (bate|estuprou|violentou|ameaca|agride)\b/,
  /\bme (frappe|bat|viole|menace)\b/,
  /\b(ananipiga|amenibaka|alinibaka)\b/,
];

/** What the text seems to say, or null. */
export function noticeCrisis(text: string): Concern | null {
  const s = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC").toLowerCase().replace(/[’‘`]/g, "'").replace(/\s+/g, " ");
  if (LIFE.some((r) => r.test(s))) return "life";
  if (HARM.some((r) => r.test(s))) return "harm";
  return null;
}
