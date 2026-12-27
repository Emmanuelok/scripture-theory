import type { Profile } from "@/lib/profile";

/**
 * The kinds of record that sync can carry to a person's account. Shared by
 * the browser (which picks what to send) and the server (which keeps only
 * what is allowed), so the two can't drift apart.
 *
 * There are two groups:
 *
 *   ordinary  carried unless the person unticks them. The server stores them
 *             as they are, so the people who run the site could read them.
 *   private   other people's names, wounds, sins, health, marriage and
 *             children. Off until the person ticks each one, and encrypted on
 *             the device before they are sent (lib/vault.ts). The server
 *             refuses them in any other form.
 *
 * The Secret Place is in neither: it never leaves the device. Anything kept
 * in localStorage outside the Profile object (Bible highlights and notes,
 * reading-plan schedules, reminders, recents, kept books) never syncs either.
 */
export const PRIVATE_KINDS = [
  "prayingFor",
  "disciples",
  "forgiveness",
  "examens",
  "healing",
  "listening",
  "marriage",
  "parenting",
] as const satisfies readonly (keyof Profile)[];

export const ORDINARY_KINDS = [
  "name",
  "locale",
  "stage",
  "need",
  "startedAt",
  "path",
  "course",
  "courses",
  "nationsPrayed",
  "adoptedNationIso",
  "memory",
  "saved",
  "fasts",
  "rule",
  "sabbath",
  "familyAltar",
  "sermons",
  "gifts",
  "fruit",
  "calling",
  "catechismProgress",
] as const satisfies readonly (keyof Profile)[];

export const SYNC_KEYS = [...ORDINARY_KINDS, ...PRIVATE_KINDS] as const;

export type OrdinaryKind = (typeof ORDINARY_KINDS)[number];
export type PrivateKind = (typeof PRIVATE_KINDS)[number];
export type SyncKey = OrdinaryKind | PrivateKind;

/** Keys that must never be stored on the server, whatever a client sends. */
export const NEVER_SYNC_KEYS = ["secretPlace"] as const satisfies readonly (keyof Profile)[];

export const isPrivateKind = (k: unknown): k is PrivateKind => (PRIVATE_KINDS as readonly unknown[]).includes(k);
export const isSyncKey = (k: unknown): k is SyncKey => (SYNC_KEYS as readonly unknown[]).includes(k);

/** What is carried when someone first turns sync on: every ordinary kind, no private one. */
export const DEFAULT_KINDS: readonly SyncKey[] = ORDINARY_KINDS;

/** Plain-language names, in the order /account lists them. One line may cover several small kinds. */
export const SYNC_LABELS: { key: SyncKey; label: string; with?: SyncKey[] }[] = [
  { key: "name", label: "Your name, language and where you are in your walk", with: ["locale", "stage", "need", "startedAt"] },
  { key: "path", label: "Your discipleship path" },
  { key: "course", label: "Progress in the courses", with: ["courses"] },
  { key: "nationsPrayed", label: "The nations you've prayed for, and the one you've adopted", with: ["adoptedNationIso"] },
  { key: "memory", label: "Verses by heart" },
  { key: "saved", label: "Saved pages and verses" },
  { key: "fasts", label: "Fasts" },
  { key: "rule", label: "Your rule of life" },
  { key: "sabbath", label: "Your Sabbath plan" },
  { key: "familyAltar", label: "Family devotions log" },
  { key: "sermons", label: "Sermon notes" },
  { key: "gifts", label: "Spiritual gifts results" },
  { key: "fruit", label: "Fruit of the Spirit check-ins" },
  { key: "calling", label: "Calling notes" },
  { key: "catechismProgress", label: "Catechism progress" },
  { key: "prayingFor", label: "The people you're praying for" },
  { key: "disciples", label: "The people you're discipling" },
  { key: "forgiveness", label: "Forgiveness walks" },
  { key: "examens", label: "Examens" },
  { key: "healing", label: "Healing prayer requests" },
  { key: "listening", label: "Listening prayer notes" },
  { key: "marriage", label: "Marriage" },
  { key: "parenting", label: "Parenting, with your children's names" },
];

/** Copy only the ordinary kinds of `data` that are in `kinds`. Never a private kind, never the Secret Place. */
export function pickSyncKeys(data: Record<string, unknown>, kinds: readonly string[] = ORDINARY_KINDS): Partial<Profile> {
  const out: Record<string, unknown> = {};
  for (const k of ORDINARY_KINDS) {
    if (kinds.includes(k) && Object.prototype.hasOwnProperty.call(data, k) && data[k] !== undefined) out[k] = data[k];
  }
  return out as Partial<Profile>;
}
