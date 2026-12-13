import type { Profile } from "@/lib/profile";

/**
 * The parts of the on-device profile that sync copies to a person's
 * account when they turn sync on at /account. Shared by the browser (which
 * picks these keys before sending) and the server (which keeps only these
 * keys before storing), so the two can't drift apart.
 *
 * The Secret Place is deliberately absent: it never leaves the device.
 * Anything kept in localStorage outside the Profile object (Bible
 * highlights and notes, reading-plan schedules, reminders, recents, kept
 * books) never syncs either.
 */
export const SYNC_KEYS = [
  "name",
  "stage",
  "locale",
  "need",
  "startedAt",
  "prayingFor",
  "memory",
  "nationsPrayed",
  "adoptedNationIso",
  "disciples",
  "fasts",
  "examens",
  "forgiveness",
  "rule",
  "listening",
  "familyAltar",
  "sermons",
  "gifts",
  "fruit",
  "healing",
  "marriage",
  "parenting",
  "sabbath",
  "calling",
  "catechismProgress",
  "path",
  "course",
  "saved",
] as const satisfies readonly (keyof Profile)[];

export type SyncKey = (typeof SYNC_KEYS)[number];

/** Keys that must never be stored on the server, whatever a client sends. */
export const NEVER_SYNC_KEYS = ["secretPlace"] as const satisfies readonly (keyof Profile)[];

/** Plain-language names for what sync carries, in the order /account lists them. */
export const SYNC_LABELS: { key: SyncKey; label: string }[] = [
  { key: "name", label: "your name" },
  { key: "locale", label: "language" },
  { key: "stage", label: "where you are in your walk" },
  { key: "path", label: "your discipleship path" },
  { key: "course", label: "course progress" },
  { key: "prayingFor", label: "the people you're praying for" },
  { key: "nationsPrayed", label: "the nations you've prayed for" },
  { key: "adoptedNationIso", label: "the nation you've adopted" },
  { key: "memory", label: "memory verses" },
  { key: "saved", label: "saved pages and verses" },
  { key: "disciples", label: "the people you're discipling" },
  { key: "fasts", label: "fasts" },
  { key: "examens", label: "examens" },
  { key: "listening", label: "listening prayer notes" },
  { key: "forgiveness", label: "forgiveness walks" },
  { key: "healing", label: "healing prayer requests" },
  { key: "rule", label: "your rule of life" },
  { key: "sabbath", label: "your Sabbath plan" },
  { key: "familyAltar", label: "family altar log" },
  { key: "marriage", label: "marriage" },
  { key: "parenting", label: "parenting" },
  { key: "sermons", label: "sermon notes" },
  { key: "gifts", label: "spiritual gifts results" },
  { key: "fruit", label: "fruit of the Spirit check-ins" },
  { key: "calling", label: "calling notes" },
  { key: "catechismProgress", label: "catechism progress" },
];

/** Copy only the syncable keys of `data`. Never includes the Secret Place. */
export function pickSyncKeys(data: Record<string, unknown>): Partial<Profile> {
  const out: Record<string, unknown> = {};
  for (const k of SYNC_KEYS) {
    if (Object.prototype.hasOwnProperty.call(data, k) && data[k] !== undefined) out[k] = data[k];
  }
  return out as Partial<Profile>;
}
