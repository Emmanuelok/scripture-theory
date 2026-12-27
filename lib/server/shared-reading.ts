import "server-only";

import { randomInt } from "node:crypto";
import { asUser } from "@/lib/server/db";
import { CODE_LETTERS, readPlace, type People, type Place, type Seen } from "@/lib/shared-reading";

/* ──────────────────────────────────────────────────────────────────
   Shared readings — server only.

   Postgres holds where each reading is. Each running copy of the server
   looks at a reading once a second while somebody here follows it, and at
   once when its leader moves, then tells every phone. So one question to the
   database serves a whole room, and it works however many copies run.

   How many follow, and in which Bibles, is counted from the open
   connections in memory. It is never written down.
────────────────────────────────────────────────────────────────── */

type Listener = { send: (event: string, data: unknown) => void; end: () => void; bible: string | null };
type Room = { code: string; ears: Set<Listener>; seen: Seen | null; timer: NodeJS.Timeout; looking: boolean; people: string };

declare global {
  var __sharedReadings: Map<string, Room> | undefined;
}
const rooms = (globalThis.__sharedReadings ??= new Map());
const MOST_IN_ROOM = 3000;
const MOST = 6000;

const ask = async (code: string): Promise<Seen | null> => {
  const [r] = await asUser(null, (q) => q<{ place: Place; turn: number }>("select place, turn from public.see_reading($1)", [code]));
  const place = readPlace(r?.place);
  return r && place ? { place, turn: r.turn } : null;
};
export const seeReading = ask;

export async function openReading(key: string, place: Place): Promise<string | null> {
  for (let i = 0; i < 8; i++) {
    const code = Array.from({ length: 5 }, () => CODE_LETTERS[randomInt(CODE_LETTERS.length)]).join("");
    const [r] = await asUser(null, (q) => q<{ ok: boolean }>("select public.open_reading($1, $2, $3) as ok", [code, key, place]));
    if (r?.ok) return code;
  }
  return null;
}
export async function moveReading(code: string, key: string, place: Place): Promise<number | null> {
  const [r] = await asUser(null, (q) => q<{ turn: number | null }>("select public.move_reading($1, $2, $3) as turn", [code, key, place]));
  if (r?.turn) void look(code);
  return r?.turn ?? null;
}
export async function endReading(code: string, key: string): Promise<boolean> {
  const [r] = await asUser(null, (q) => q<{ ok: boolean }>("select public.end_reading($1, $2) as ok", [code, key]));
  if (r?.ok) void look(code);
  return Boolean(r?.ok);
}

function peopleIn(room: Room): People {
  const n = new Map<string, number>();
  for (const e of room.ears) if (e.bible) n.set(e.bible, (n.get(e.bible) ?? 0) + 1);
  const bibles = [...n].map(([id, k]) => ({ id, n: k })).sort((a, b) => b.n - a.n || (a.id < b.id ? -1 : 1));
  return { phones: bibles.reduce((k, b) => k + b.n, 0), bibles };
}

async function look(code: string): Promise<void> {
  const room = rooms.get(code);
  if (!room || room.looking) return;
  room.looking = true;
  try {
    const seen = await ask(code);
    if (!seen) {
      for (const e of room.ears) { e.send("over", {}); e.end(); }
      close(room);
      return;
    }
    if (seen.turn !== room.seen?.turn) {
      room.seen = seen;
      for (const e of room.ears) e.send("place", seen);
    }
    const people = JSON.stringify(peopleIn(room));
    if (people !== room.people) {
      room.people = people;
      const p = JSON.parse(people) as People;
      for (const e of room.ears) e.send("people", p);
    }
  } catch {
    // The database is out of reach for a moment: the phones keep the verse they have.
  } finally {
    room.looking = false;
  }
}
function close(room: Room) {
  clearInterval(room.timer);
  rooms.delete(room.code);
}

/** Follow a reading. Returns null when it doesn't exist, or a way to stop. */
export async function follow(code: string, listener: Listener): Promise<(() => void) | "none" | "full"> {
  const all = [...rooms.values()].reduce((n, r) => n + r.ears.size, 0);
  if (all >= MOST || (rooms.get(code)?.ears.size ?? 0) >= MOST_IN_ROOM) return "full";
  const seen = rooms.get(code)?.seen ?? (await ask(code));
  if (!seen) return "none";
  let room = rooms.get(code);
  if (!room) {
    room = { code, ears: new Set(), seen, looking: false, people: "", timer: setInterval(() => void look(code), 1000) };
    room.timer.unref?.();
    rooms.set(code, room);
  }
  const mine = room;
  mine.ears.add(listener);
  listener.send("place", mine.seen ?? seen);
  listener.send("people", peopleIn(mine));
  return () => {
    mine.ears.delete(listener);
    if (!mine.ears.size && rooms.get(code) === mine) close(mine);
  };
}
