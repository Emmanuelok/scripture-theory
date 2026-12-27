/** Names shared by the report button, the moderation queue and the server. */

export const ITEM_KINDS = ["prayer", "testimony", "yes", "cohort_prayer"] as const;
export type ItemKind = (typeof ITEM_KINDS)[number];

export const KIND_LABEL: Record<ItemKind, string> = {
  prayer: "Prayer Wall",
  testimony: "Testimony",
  yes: "Wall of Yeses",
  cohort_prayer: "Group prayer",
};

/** Why someone reports a post. The first three are looked at first. */
export const REPORT_REASONS = [
  { key: "danger", label: "Someone may be in danger" },
  { key: "child", label: "It's about a child, or a child posted it" },
  { key: "identifies", label: "It gives away who or where someone is" },
  { key: "abuse", label: "It's cruel, hateful or threatening" },
  { key: "sexual", label: "It's sexual" },
  { key: "scam", label: "It asks for money or sells something" },
  { key: "false", label: "It isn't a prayer or a true story" },
  { key: "other", label: "Something else" },
] as const;
export type ReportReason = (typeof REPORT_REASONS)[number]["key"];

export const REASON_LABEL: Record<string, string> = Object.fromEntries(REPORT_REASONS.map((r) => [r.key, r.label]));

/** What the automatic checks noticed (public.auto_check in 0014). */
export const CHECK_LABEL: Record<string, string> = {
  crisis: "May be about suicide or self-harm",
  danger: "May describe violence or abuse",
  link: "Has a link",
  email: "Has an email address",
  phone: "Has a phone number",
  contact: "Asks for contact elsewhere",
  address: "May have a street address",
  money: "Mentions money",
  language: "Has strong language",
  shouting: "Mostly capital letters",
  repeated: "Repeats one letter many times",
  two_names: "May have a surname",
};

export type QueueState = "waiting" | "shown" | "hidden" | "all";

export type QueueItem = {
  kind: ItemKind;
  id: string;
  shown_name: string | null;
  nameless: boolean;
  place: string | null;
  parts: { label: string; text: string }[];
  state: "waiting" | "shown" | "hidden";
  status: string | null;
  reasons: string[];
  reports: { reason: string; note: string | null; at: string }[];
  report_count: number;
  created_at: string;
  edited_at: string | null;
};

export type LogEntry = {
  id: number;
  at: string;
  moderator: string;
  action: string;
  kind: string;
  item_id: string | null;
  reason: string | null;
};

export type BlockedPerson = { id: string; label: string; created_at: string };
