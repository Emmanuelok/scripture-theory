import { canon } from "@/data/bible/canon";
import { COURSE_WEEKS } from "@/data/course";
import { STAGES as PATH_STAGES } from "@/data/path";
import { readingPlans } from "@/data/readings";
import { CHANGELOG, latestChangelogDate } from "@/data/changelog";
import { PACE_COPY, readPace } from "@/lib/coursePace";
import { dueVerses } from "@/lib/memorySchedule";
import type { DiscipleStage, Profile } from "@/lib/profile";
import { windowFor } from "@/lib/windows";

/* ──────────────────────────────────────────────────────────────────
   "Where to next": a few things worth picking up, each with the reason it is
   there, taken only from what this device holds. Rules in code, no AI, and no
   blame: a thing left for a while is simply still open. "Not now" puts one
   away for some days and the next one moves up.
────────────────────────────────────────────────────────────────── */

export type NextStep = {
  id: string;
  rank: number;
  title: string;
  /** Why this one: always a plain fact the reader can check. */
  why: string;
  cta: string;
  href: string;
  glass: string;
  /** How many days "Not now" puts it away for. */
  rest: number;
};
export type LastRead = { bookId: string; chapter: number; at: string };
export type Held = {
  profile: Profile;
  /** Days read of each reading plan. */
  progress: Record<string, number[]>;
  lastRead: LastRead | null;
  /** Pages opened lately. */
  opened: string[];
  newsSeen: string | null;
  now: Date;
};

const DAY = 86_400_000;
export function daysSince(iso: string | undefined, now: Date): number {
  const t = iso ? new Date(iso).getTime() : NaN;
  return Number.isNaN(t) ? Infinity : Math.floor((now.getTime() - t) / DAY);
}
const ago = (n: number) => (n <= 0 ? "today" : n === 1 ? "yesterday" : n < 14 ? `${n} days ago` : n < 60 ? `${Math.floor(n / 7)} weeks ago` : `${Math.floor(n / 30)} months ago`);
const several = (n: number, one: string, many: string) => (n === 1 ? one : `${n} ${many}`);

/** What the site can offer someone at each place, in the order it usually helps. */
const BY_STAGE: Record<DiscipleStage, [href: string, title: string, cta: string][]> = {
  seeker: [
    ["/gospel", "Meet Jesus in four short parts", "Open the gospel"],
    ["/read?plan=john", "Read the Gospel of John for yourself", "Start with John 1"],
    ["/apologetics", "Bring your hardest question", "Honest questions"],
    ["/jesus", "See His whole life in order", "Open the life of Jesus"],
    ["/connect", "Visit a church, just to look", "Churches near you"],
  ],
  new: [
    ["/new-believer", "Your first days with Jesus", "Open the first week"],
    ["/course", "Twelve weeks on the foundations of the faith", "Begin week 1"],
    ["/connect", "Find a church to belong to", "Churches near you"],
    ["/pray", "Learn to pray from the prayer Jesus gave", "Open the prayer"],
    ["/witness", "Tell one friend what happened to you", "Get ready to tell it"],
  ],
  growing: [
    ["/memory", "Learn one verse by heart this week", "Choose a verse"],
    ["/witness", "Pray for one person who doesn’t yet know Jesus", "Open Witness"],
    ["/rule", "Write a simple rule for your week", "Write yours"],
    ["/gifts", "Find where you might serve", "See the gifts"],
    ["/disciple", "Walk The Path, twelve stages of following Jesus", "Open The Path"],
  ],
  leader: [
    ["/disciple/journey", "Name one person to walk with this quarter", "Open their journey"],
    ["/course/lead", "Take a small group through Foundations", "Lead the course"],
    ["/every-tongue", "Read a chapter with a room of many languages", "Lead a reading"],
    ["/cohort", "Gather a few people to learn together", "Open cohorts"],
  ],
  pastor: [
    ["/connect/claim", "Let newcomers in your city find your church", "Claim your church"],
    ["/every-tongue", "Read Scripture with every language in your church", "Lead a reading"],
    ["/communion", "Prepare the Lord’s Table", "Open Communion"],
    ["/bedside", "Sit with someone who is dying", "Open Bedside"],
    ["/course/lead", "Give your new believers twelve weeks", "Lead the course"],
  ],
};
const STAGE_WHY: Record<DiscipleStage, string> = {
  seeker: "You said you’re exploring.",
  new: "You said you’re new to following Jesus.",
  growing: "You said you’re growing.",
  leader: "You said you’re leading others.",
  pastor: "You said you’re a pastor.",
};

/** The chapter after the last one read, unless the Bible ends there. */
export function chapterAfter(last: LastRead): { book: string; name: string; chapter: number } | null {
  const i = canon.findIndex((b) => b.id === last.bookId);
  if (i < 0) return null;
  if (last.chapter < canon[i].chapters) return { book: canon[i].id, name: canon[i].name, chapter: last.chapter + 1 };
  return canon[i + 1] ? { book: canon[i + 1].id, name: canon[i + 1].name, chapter: 1 } : null;
}

export function nextSteps({ profile, progress, lastRead, opened, newsSeen, now }: Held): NextStep[] {
  const out: NextStep[] = [];
  const add = (id: string, rank: number, href: string, title: string, why: string, cta: string, more: { glass?: string; rest?: number } = {}) =>
    out.push({ id, rank, href, title, why, cta, glass: more.glass ?? windowFor(href.replace(/[?#].*/, "")), rest: more.rest ?? 3 });
  const weekday = now.getDay();

  const fast = (profile.fasts ?? []).find((f) => !f.endedAt && !f.broken);
  if (fast) {
    const end = fast.endsAt ? new Date(fast.endsAt) : null;
    add("fast", 100, "/fast", fast.focus || "Your fast", end ? `You’re on day ${daysSince(fast.startedAt, now) + 1}. It ends ${end.toLocaleString(undefined, { weekday: "long", hour: "numeric", minute: "2-digit" })}.` : `You’re on day ${daysSince(fast.startedAt, now) + 1} of a fast.`, "Open your fast", { rest: 1 });
  }

  const course = profile.course;
  if (course) {
    const done = new Set(course.weeksComplete ?? []);
    const next = COURSE_WEEKS.find((w) => !done.has(w.week));
    if (!next && !course.passed) add("course-exam", 95, "/course/exam", "The last page of Foundations", "All twelve weeks are done. The exam has 24 questions, and 80% earns the certificate.", "Open the exam");
    else if (next && done.size) {
      const pace = readPace(course, now), copy = PACE_COPY[pace.cadence];
      add("course-next", pace.cadence === "steady" || pace.cadence === "ahead" ? 85 : 78, `/course/week/${next.week}`, `${next.title}`, pace.cadence === "steady" ? `Week ${next.week} of 12 in Foundations is next.` : `Week ${next.week} of 12 in Foundations. ${copy.sub}`, "Open the week");
    }
    const since = daysSince(course.certifiedAt, now);
    if (course.passed && since >= 330 && since < Infinity) add("course-recall", 45, "/course/history", "Walk Foundations a second time", `You finished it ${ago(since)}.`, "Look back", { rest: 30 });
  }

  const plan = readingPlans.map((p) => ({ p, days: progress[p.id] ?? [] })).filter((x) => x.days.length && x.days.length < x.p.days.length).sort((a, b) => b.days.length - a.days.length)[0];
  if (plan) {
    const d = plan.p.days.find((x) => !plan.days.includes(x.day))!;
    add("plan", 76, `/read?plan=${plan.p.id}`, d.reference, `Day ${d.day} of ${plan.p.days.length} in ${plan.p.name}.`, "Open the plan", { rest: 1, glass: "read" });
  }
  const after = lastRead && chapterAfter(lastRead);
  if (after && lastRead) {
    const book = canon.find((b) => b.id === lastRead.bookId)!.name;
    add("chapter", 74, `/bible/${after.book}/${after.chapter}`, `${after.name} ${after.chapter}`, `You read ${book} ${lastRead.chapter} ${ago(daysSince(lastRead.at, now))}.`, "Read on", { rest: 1, glass: "bible" });
  }

  const due = dueVerses(profile.memory ?? [], now);
  if (due.length) add("memory", due.length >= 3 ? 72 : 58, `/memory?verse=${encodeURIComponent(due[0].verse.id)}#practice`, due.length === 1 ? `Say ${due[0].verse.ref} again` : `Say ${due[0].verse.ref} and ${due.length - 1} more`, "Saying a verse again just before it slips is what makes it stay.", "Say it now", { rest: 1 });

  if (profile.path) {
    const done = new Set(profile.path.completed ?? []);
    const s = PATH_STAGES.find((x) => !done.has(x.stage));
    if (s) add("path", 70, s.href || "/disciple", s.nextStep, `Stage ${s.stage} of ${PATH_STAGES.length} on The Path: ${s.name}.`, "Open this stage");
    const waiting = (profile.path.events ?? []).filter((e) => e.type === "pastor_request").length > (profile.path.pastorConfirmed?.length ?? 0);
    if (waiting) add("pastor", 35, "/connect", "Meet the pastor you asked for", "You asked to be introduced. If no one has answered, try another church near you.", "Churches near you", { rest: 7 });
  }

  const sick = (profile.healing ?? []).filter((h) => h.status === "praying" || h.status === "improving");
  if (sick.length) add("heal", 68, "/heal", `Pray for ${sick[0].who}`, `${several(sick.length, "This prayer is", "prayers for healing are")} still open.`, "Pray now", { rest: 1 });

  const quiet = (profile.prayingFor ?? []).map((p) => ({ p, days: daysSince(p.prayedAt?.at(-1) ?? p.addedAt, now) })).filter((x) => x.days >= 7).sort((a, b) => b.days - a.days);
  if (quiet.length) add("people", 64, "/today#people", `Pray for ${quiet[0].p.name}`, quiet[0].days === Infinity ? "They are on your list." : quiet[0].p.prayedAt?.length ? `You last prayed for them here ${ago(quiet[0].days)}.` : `You put them on your list ${ago(quiet[0].days)}.`, "Open your list", { glass: "name-book", rest: 1 });

  const walking = (profile.disciples ?? []).map((d) => ({ d, days: daysSince(d.events?.at(-1)?.date ?? d.startedAt, now) })).filter((x) => x.days >= 14 && x.days < Infinity).sort((a, b) => b.days - a.days);
  if (walking.length) add("disciples", 60, "/disciple/journey", `See how ${walking[0].d.name} is`, `Your last note about them was ${ago(walking[0].days)}.`, "Open their journey");

  if (profile.marriage?.partnerName) {
    const last = daysSince([...(profile.marriage.daysLogged ?? [])].sort().at(-1), now);
    if (last >= 7) add("marriage", 44, "/marriage", `Pray for ${profile.marriage.partnerName}`, last === Infinity ? "There is a theme for each day of the week." : `You last marked this ${ago(last)}. There is a theme for each day.`, "Open today’s theme");
  }
  const children = profile.parenting?.children ?? [];
  if (children.length) {
    const last = daysSince([...(profile.parenting?.daysLogged ?? [])].sort().at(-1), now);
    if (last >= 7) add("children", 43, "/parenting", `Pray for ${children.map((c) => c.name).join(", ")}`, last === Infinity ? "You wrote their names here." : `You last marked this ${ago(last)}.`, "Open the prayers");
  }
  const holding = (profile.forgiveness ?? []).filter((f) => !f.releasedAt).length;
  if (holding) add("forgive", 40, "/forgive", "Go on with the forgiveness walk", `${several(holding, "One walk is", "walks are")} still open. There is no hurry.`, "Take the next step", { rest: 7 });

  if (weekday === 0) add("letter", 66, "/sabbath/letter", "Read the letter about your week", "It’s Sunday, and it is written from what you did here.", "Open the letter", { rest: 1 });
  if ((weekday === 5 || weekday === 6) && !profile.sabbath?.day) add("sabbath", 42, "/sabbath", "Plan a day of rest", "The week is nearly over, and you haven’t chosen a day yet.", "Plan it", { rest: 7 });

  const newest = latestChangelogDate(), top = CHANGELOG[0];
  if (top && newest && (!newsSeen || newsSeen < newest)) add("news", 38, "/whats-new", top.title, "New here since you last looked.", "See what’s new", { rest: 14 });

  const answered = (profile.secretPlace?.prayers ?? []).filter((p) => p.status === "answered").length;
  if (answered) add("answered", 25, "/secret-place", "Look back on answered prayers", `You marked ${several(answered, "one prayer", "prayers")} as answered.`, "Remember them", { rest: 14 });

  if (!profile.stage) add("start", 82, "/start", "Say where you are with Jesus", "It takes half a minute, and the page then fits you better.", "Get started", { rest: 7 });
  else {
    const list = BY_STAGE[profile.stage];
    const fresh = list.filter(([href]) => !opened.includes(href.replace(/[?#].*/, "")) && !(href === "/course" && profile.course) && !(href === "/disciple" && profile.path));
    fresh.forEach(([href, title, cta], i) => add(`stage:${href}`, 62 - i, href, title, STAGE_WHY[profile.stage!], cta, { rest: 14 }));
  }
  return out.sort((a, b) => b.rank - a.rank);
}

/** What was put away with "Not now": step id → the day it may come back, YYYY-MM-DD. */
export type PutAway = Record<string, string>;
export const stillAway = (away: PutAway, id: string, day: string) => (away[id] ?? "") > day;

/** The leading steps: never more than one of the stage's own beside others, so the page isn't all suggestions. */
export function chosen(steps: NextStep[], away: PutAway, day: string, most = 5): NextStep[] {
  let own = 0;
  return steps.filter((s) => !stillAway(away, s.id, day) && !(s.id.startsWith("stage:") && ++own > 2)).slice(0, most);
}
