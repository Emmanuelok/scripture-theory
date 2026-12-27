/**
 * Names and passphrases for accounts that need no email address.
 *
 * Shared by the sign-up form and the server, so both give the same answer.
 * The server always checks again: anyone can call it directly.
 */

export const HANDLE_MIN = 3;
export const HANDLE_MAX = 30;
export const PASSPHRASE_MIN = 10;
export const PASSPHRASE_MAX = 200;

/**
 * Accounts made with a handle still need something in Better Auth's email
 * column. This domain can never receive mail (RFC 2606 reserves .invalid),
 * the address is random, and it is never shown to anyone.
 */
export const PLACEHOLDER_DOMAIN = "no-email.invalid";

export function isPlaceholderEmail(email: string | null | undefined): boolean {
  const e = (email ?? "").trim().toLowerCase().replace(/\.+$/, "");
  return e.endsWith(`@${PLACEHOLDER_DOMAIN}`) || e.endsWith(`.${PLACEHOLDER_DOMAIN}`);
}

/** The spelling to keep and show: composed Unicode, no stray spaces. */
export function displayHandle(raw: string): string {
  return raw.normalize("NFKC").trim();
}

/**
 * The form two handles are compared in. "Ama", "AMA" and "ａｍａ" are one
 * name. NFKC runs again after lower-casing because lower-casing can itself
 * leave a decomposed letter.
 */
export function handleKey(raw: string): string {
  return raw.normalize("NFKC").trim().toLowerCase().normalize("NFKC");
}

// Scripts whose letters may appear together in one name. Anything else that
// mixes scripts is refused, because letters that look alike ("аmа" with
// Cyrillic letters) are how one person passes for another.
const SCRIPT_GROUPS: RegExp[] = [
  /\p{Script=Latin}/u,
  /\p{Script=Cyrillic}/u,
  /\p{Script=Greek}/u,
  /\p{Script=Armenian}/u,
  /\p{Script=Hebrew}/u,
  /\p{Script=Arabic}/u,
  /\p{Script=Ethiopic}/u,
  /\p{Script=Cherokee}/u,
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Bopomofo}]/u,
];

// Letters from other alphabets that are drawn like Latin ones. Used only to
// compare a name against the reserved list.
const LOOKALIKES: Record<string, string> = {
  а: "a", в: "b", с: "c", ԁ: "d", е: "e", ё: "e", һ: "h", і: "i", ї: "i", ј: "j", к: "k", м: "m", н: "h", о: "o",
  р: "p", ѕ: "s", т: "t", у: "y", х: "x", ԛ: "q", ԝ: "w", ɡ: "g",
  α: "a", β: "b", ε: "e", ι: "i", κ: "k", ν: "v", ο: "o", ρ: "p", τ: "t", υ: "u", χ: "x", ϲ: "c", ϳ: "j",
  "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", ı: "i", ł: "l", ø: "o",
};

function skeleton(key: string): string {
  return Array.from(key.normalize("NFD").replace(/\p{M}/gu, ""))
    .map((c) => LOOKALIKES[c] ?? c)
    .join("");
}

/**
 * Names nobody may take. The first list is refused only as the whole name:
 * Jesús is an ordinary first name, so "jesus.garcia" is welcome. The second
 * is refused as any word in the name, since "ama_moderator" would pass for
 * someone who speaks for the site.
 */
const RESERVED_WHOLE = [
  "jesus", "jesuschrist", "christ", "christjesus", "yeshua", "yahshua", "messiah", "god", "almightygod", "yahweh",
  "yhwh", "jehovah", "elohim", "adonai", "allah", "holyspirit", "holyghost", "satan", "devil", "lucifer",
  "root", "system", "security", "help", "info", "contact", "privacy", "account", "accounts", "everyone", "anonymous",
  "anon", "someone", "nobody", "me", "you", "null", "undefined", "none", "unknown", "deleted", "guest", "user", "test",
  "bible", "scripture", "church", "pastor", "editor", "team", "crew", "webmaster", "postmaster", "hostmaster", "abuse",
  "noreply", "owner", "founder",
];
const RESERVED_WORDS = [
  "admin", "admins", "administrator", "administrators", "sysadmin", "superadmin", "superuser", "mod", "mods",
  "moderator", "moderators", "staff", "official", "support", "scriptureid", "scriptureidentity", "scripturetheory",
];

export function isReservedHandle(raw: string): boolean {
  const plain = handleKey(raw);
  const joinedPlain = plain.replace(/[._-]/g, "");
  const joined = skeleton(joinedPlain);
  if (RESERVED_WHOLE.includes(joined) || RESERVED_WHOLE.includes(joinedPlain)) return true;
  if (RESERVED_WORDS.includes(joined) || RESERVED_WORDS.includes(joinedPlain)) return true;
  // "admin2", "the-moderator", "scriptureid.team"
  const words = [...plain.split(/[._\-\d]+/), ...skeleton(plain).split(/[._-]+/)].filter(Boolean);
  if (words.some((w) => RESERVED_WORDS.includes(skeleton(w)))) return true;
  return /scripture(id|identity|theory)/.test(joined) || /administrator|moderator/.test(joined);
}

export type HandleCheck = { ok: true; key: string; display: string } | { ok: false; error: string };

const lengthOf = (s: string) => Array.from(s).length;

/**
 * Is this a name someone may take? Says nothing about whether it is taken.
 * `allowReserved` is for a handle the operator set aside for an admin.
 */
export function checkHandle(raw: unknown, { allowReserved = false }: { allowReserved?: boolean } = {}): HandleCheck {
  if (typeof raw !== "string" || raw.length > 200) return { ok: false, error: "Please choose a name." };
  const display = displayHandle(raw);
  const key = handleKey(raw);
  if (!key) return { ok: false, error: "Please choose a name." };
  if (lengthOf(key) < HANDLE_MIN) return { ok: false, error: `Your name needs at least ${HANDLE_MIN} characters.` };
  if (lengthOf(key) > HANDLE_MAX || lengthOf(display) > HANDLE_MAX) {
    return { ok: false, error: `Please keep your name to ${HANDLE_MAX} characters or fewer.` };
  }
  if (!/^[\p{L}\p{M}\p{N}._-]+$/u.test(key)) {
    return { ok: false, error: "Use letters, numbers, dots, dashes and underscores only. Letters from any language are fine." };
  }
  if (!/^[\p{L}\p{N}]/u.test(key) || !/[\p{L}\p{M}\p{N}]$/u.test(key)) {
    return { ok: false, error: "Start and end your name with a letter or a number." };
  }
  // Stacked marks can cover the text above and below a name.
  if (/\p{M}{3,}/u.test(key)) return { ok: false, error: "That name has too many accents on one letter." };
  if (/^[\d._-]+$/.test(key) && key.replace(/\D/g, "").length >= 6) {
    return { ok: false, error: "Please don't use a phone number. Others can see the name you choose." };
  }
  if (SCRIPT_GROUPS.filter((g) => g.test(key)).length > 1) {
    return { ok: false, error: "Please use letters from one alphabet, so nobody's name can be copied with look-alike letters." };
  }
  if (!allowReserved && isReservedHandle(key)) return { ok: false, error: "That name isn't available. Please choose another." };
  return { ok: true, key, display };
}

// ── Passphrases ───────────────────────────────────────────────────

/**
 * Very common choices of ten characters or more, compared without case,
 * spaces or punctuation. Short ones ("password", "123456") never get this
 * far, because ten characters is the minimum.
 */
const COMMON = new Set([
  "password12", "password123", "password1234", "password12345", "password123456", "passwordpassword", "mypassword",
  "mypassword1", "passw0rd123", "p4ssw0rd123", "thepassword", "newpassword", "changeme123", "letmein123", "letmeinnow",
  "welcome123", "welcome1234", "iloveyou123", "iloveyou12", "iloveyouso", "iloveyoutoo", "iloveyoujesus", "ilovejesus",
  "ilovejesus1", "ilovejesus123", "jesuslovesme", "jesuslovesyou", "jesuschrist", "jesuschrist1", "jesusislord",
  "jesusislord1", "jesussaves", "jesussaves1", "jesus12345", "jesus123456", "godisgood1", "godisgood123", "godislove1",
  "godislove123", "godislove12", "thankyoujesus", "thankyoulord", "praisethelord", "hallelujah", "hallelujah1",
  "halleluyah", "alleluia123", "blessed123", "blessedbygod", "faith12345", "amazinggrace", "thelordismyshepherd",
  "john316john316", "scriptureid", "scripturetheory", "holyspirit", "holyspirit1", "emmanuel123", "emmanuel12",
  "1234567890", "12345678910", "123456789012", "0123456789", "9876543210", "0987654321", "1111111111", "0000000000",
  "1212121212", "1231231231", "123123123123", "1122334455", "1q2w3e4r5t", "1q2w3e4r5t6y", "1qaz2wsx3edc", "qwertyuiop",
  "qwertyuiop123", "qwerty12345", "qwerty123456", "qwertyuiopasdfghjkl", "asdfghjkl1", "asdfghjkl123", "zxcvbnm123",
  "abcdefghij", "abcdefghijk", "abcdefghijklmnopqrstuvwxyz", "abc1234567", "abcd123456", "abcde12345", "aaaaaaaaaa",
  "aaaaaaaaaaaa", "football123", "liverpool1", "liverpool123", "manchester1", "manchesterunited", "chelsea123",
  "arsenal123", "barcelona1", "barcelona123", "superman123", "batman12345", "sunshine123", "sunshine12", "princess123",
  "princess12", "michael123", "monkey1234", "dragon1234", "master1234", "computer123", "samsung123", "trustno1trustno1",
  "correcthorsebatterystaple", "administrator", "ghana12345", "nigeria123", "nigeria1234", "kenya12345",
]);

const squash = (s: string) => s.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/** Null when the passphrase is acceptable, otherwise what to tell the person. */
export function passphraseProblem(passphrase: unknown, handle?: string | null): string | null {
  if (typeof passphrase !== "string" || !passphrase) return "Please choose a passphrase.";
  const plain = passphrase.normalize("NFKC");
  if (lengthOf(plain) < PASSPHRASE_MIN) {
    return `Please use at least ${PASSPHRASE_MIN} characters. A few words you'll remember work well.`;
  }
  if (passphrase.length > PASSPHRASE_MAX) return `Please keep your passphrase to ${PASSPHRASE_MAX} characters or fewer.`;
  const flat = squash(plain);
  if (new Set(Array.from(plain.toLowerCase())).size < 4) return "Please use more than a few different characters.";
  if (COMMON.has(flat)) return "That passphrase is one of the first anyone would guess. Please choose another.";
  if (handle) {
    const h = squash(handle);
    if (h && (flat === h || flat.replace(/\d+$/, "") === h || flat === h + h)) {
      return "Your passphrase can't be the same as your name.";
    }
  }
  return null;
}
