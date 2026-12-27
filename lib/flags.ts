/** A flag as the phone's own letters, for beside a name. */
export function flagEmoji(iso: string): string {
  if (!iso || iso.length !== 2) return "🏳️";
  return String.fromCodePoint(...[...iso.toUpperCase()].map((c) => 127397 + c.charCodeAt(0)));
}

/** A flag as a drawing, from our own server (app/api/flag), so no other company sees who looked at it. */
export const flagUrl = (iso: string) => `/api/flag/${iso.toLowerCase()}`;
