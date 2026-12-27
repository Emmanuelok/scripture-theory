/**
 * ScriptureID changelog — a believer-facing record of what is
 * new, written in plain English. Entries are dated; the platform
 * compares the latest entry's date against the device's last-seen
 * marker to know whether to surface a quiet "what's new" nudge.
 *
 * Add new entries at the TOP of the list.
 */

export type ChangelogEntry = {
  date: string;       // YYYY-MM-DD
  title: string;
  body: string;
  links?: { label: string; href: string }[];
};

export const CHANGELOG: ChangelogEntry[] = [
  {
    date: "2026-12-27",
    title: "Find a verse you half remember",
    body:
      "Type a verse the way you remember it, even with wrong or missing words. We look in seven English Bibles and show you the verse. Search also finds people, places and your own notes, and can keep to what JESUS says. A new page, Is it in the Bible?, tells you whether a saying is really there.",
    links: [{ label: "Search", href: "/search" }, { label: "Is it in the Bible?", href: "/in-the-bible" }],
  },
  {
    date: "2026-12-27",
    title: "Learn any passage by heart",
    body:
      "You can now learn any passage, from one verse to a whole chapter, in any of the Bibles we have. Hear it, cover its words, use the first letters, put the phrases in order, type it, or record yourself saying it. We tell you when to say it again, by how well you remembered it. You can print your verses as cards and share your list.",
    links: [{ label: "Verses by heart", href: "/memory" }],
  },
  {
    date: "2026-12-27",
    title: "A new Bible timeline",
    body:
      "Choose any year and see who was king, who the prophets were and which country was strongest. The timeline has more than a hundred and fifty people, kings and books, and a hundred events with a verse for each. You can search it, slide along it or press Play.",
    links: [{ label: "Bible timeline", href: "/timeline" }],
  },
  {
    date: "2026-12-27",
    title: "Pray for the world on a globe",
    body:
      "Pray for the world now shows the news on a globe you can turn. Each situation has things to pray for, a verse and a short prayer. You can pray for seven situations, one after another. A country a day shows where today is in the list, marks the countries you have prayed for, and tells you the day of any country.",
    links: [{ label: "Pray for the world", href: "/pray/live" }, { label: "A country a day", href: "/pray/nations" }],
  },
  {
    date: "2026-12-27",
    title: "A new map of the Bible",
    body:
      "The atlas now has more than twelve hundred places. Tap one to read what happened there. You can also follow fourteen journeys, such as those of Abraham, Ruth, David, Jesus and Paul, with the verse at each stop. Every place has its own page.",
    links: [{ label: "Bible atlas", href: "/atlas" }, { label: "Every place, A to Z", href: "/places" }],
  },
  {
    date: "2026-12-27",
    title: "Hebrew and Greek words",
    body:
      "Every Hebrew and Greek word in the Bible now has a page. It shows how the word sounds, what it means and every verse that uses it. Each book of the Bible also has a page with its people, places and main words.",
    links: [{ label: "Hebrew and Greek words", href: "/word" }],
  },
  {
    date: "2026-12-27",
    title: "Everyone in the Bible",
    body:
      "The Bible names about three thousand people. Each one now has a page with their family tree, their story and every verse that names them. You can choose any two people to see how they are related.",
    links: [{ label: "Everyone in the Bible", href: "/people" }],
  },
  {
    date: "2026-12-27",
    title: "The Christian year in three calendars",
    body:
      "The Christian year now shows the main days of the Western, Orthodox and Ethiopian churches side by side. You can save the days you choose to your own calendar. Every devotional can now be read as a five-minute study with three questions and a prayer.",
    links: [
      { label: "The Christian year", href: "/calendar" },
      { label: "Devotionals", href: "/devotional" },
    ],
  },
  {
    date: "2026-12-27",
    title: "Choose how long you have today",
    body:
      "On the Today page you can choose 5, 15, 30 or 60 minutes, and it plans your reading and prayer to fit. Daily prayer now covers all 150 psalms each month and the New Testament each year. The examen, lament, forgiveness, listening prayer and the Lord's Supper can be read aloud to you.",
    links: [
      { label: "Today", href: "/today" },
      { label: "Daily prayer", href: "/hours" },
    ],
  },
  {
    date: "2026-12-27",
    title: "Scripture Theory is now ScriptureID",
    body:
      "ScriptureID has a new name and a new look, and every old page is still here. You can read 41 whole Bibles in 31 languages, and keep most of them for reading without internet. You can read in two languages side by side, or read with a group where each phone shows its own language. You can see everything each person in the Bible says. Bedside has psalms and prayers for sitting with someone who is dying. You can also write notes in a Bible and leave it to someone you love.",
    links: [
      { label: "Two languages", href: "/two-tongues" },
      { label: "Read together in many languages", href: "/every-tongue" },
      { label: "Who says it", href: "/bible/voices" },
      { label: "Bedside", href: "/bedside" },
      { label: "Leave a Bible to someone", href: "/leave" },
    ],
  },
  {
    date: "2026-05-25",
    title: "Course 6 · Knowing God, and a new Vocation section",
    body:
      "This update adds two things. The first is Course 6, Knowing God, which spends twelve unhurried weeks on God's revealed character (holy, love, sovereign, wise, merciful, just, unchanging, faithful, present, knowing, good, glorious). It is a course to walk for a lifetime, and it brings the growth tract to 72 weeks. The second is a new Vocation section at /vocation, with pastoral guidance for believers weighing formal study: prospective students, those enrolled full-time, bivocational learners, and postgraduates. Rather than a directory, it offers a framework for discernment and links out to ATS, ABHE, and other trustworthy bodies.",
    links: [
      { label: "Knowing God", href: "/track/knowing" },
      { label: "Vocation", href: "/vocation" },
      { label: "Should I go to seminary?", href: "/vocation/seminary" },
    ],
  },
  {
    date: "2026-05-24",
    title: "Course 5 · Making Disciples turns the tract outward",
    body:
      "After 48 weeks of forming the believer inwardly, Course 5 turns them outward. Its twelve weeks apply the Great Commission: your story, the gospel in plain words, praying for the lost, friendship before evangelism, listening, invitation, the first thirty days, into the Body, reproducing reproducers (2 Timothy 2:2), the hard cases (Monica praying for Augustine), and your part in the global mission. The growth tract now runs to 60 weeks. Prerequisites: Foundations, Story of God, Disciplines, Sermon on the Mount.",
    links: [
      { label: "Making Disciples", href: "/track/making" },
      { label: "The growth tract", href: "/track" },
    ],
  },
  {
    date: "2026-05-23",
    title: "Improvements across the courses: search, memory, and /me progress",
    body:
      "Three small improvements make the existing 48 weeks more useful. Global search now indexes every week of every course in the growth tract, not only Foundations. The memory trainer now includes all 48 course memory verses, so you can keep them fresh alongside the rest of the catalog. And /me has a new growth-tract progress card that shows where you are in each course at a glance.",
    links: [
      { label: "Search", href: "/search" },
      { label: "Memory trainer", href: "/memory" },
      { label: "Your walk", href: "/me" },
    ],
  },
  {
    date: "2026-05-22",
    title: "Course 4 · The Sermon on the Mount",
    body:
      "Course 4 spends twelve weeks working slowly through Matthew 5–7, Jesus's longest recorded sermon. It covers the Beatitudes, salt and light, the Law fulfilled, anger, lust, oaths, love of enemies, almsgiving and prayer and fasting done in secret, treasures and anxiety, judging and asking, the narrow gate, and the two builders. The growth tract now runs to 48 weeks. Prerequisites: Foundations, Story of God, Disciplines.",
    links: [
      { label: "The Sermon on the Mount", href: "/track/sermon" },
      { label: "The growth tract", href: "/track" },
    ],
  },
  {
    date: "2026-05-21",
    title: "Course 3 · Disciplines of the Faith",
    body:
      "Course 3 is now live, adding twelve weeks on the historic spiritual disciplines: prayer, study, fasting, solitude, simplicity, service, submission, confession, Sabbath, worship, guidance, and celebration. Each week takes you into the practice tool already built into ScriptureID (/secret-place, /fast, /examen, /sabbath, /hours), so the course is a guided tour of the disciplines and of the platform at the same time. Prerequisites: Foundations and The Story of God.",
    links: [
      { label: "Disciplines of the Faith", href: "/track/disciplines" },
      { label: "The growth tract", href: "/track" },
    ],
  },
  {
    date: "2026-05-20",
    title: "Course 2 · Final exam, certificate, and workbook",
    body:
      "The Story of God now finishes the way Foundations does. A 24-question final exam draws two questions from each week, and if you score 80% or more you can print a certificate with your own name on it. The complete twelve-week workbook is ready to print for offline reading or for leading a group.",
    links: [
      { label: "Final exam", href: "/track/story-of-god/exam" },
      { label: "Certificate", href: "/track/story-of-god/certificate" },
      { label: "Workbook", href: "/track/story-of-god/workbook" },
    ],
  },
  {
    date: "2026-05-19",
    title: "The growth tract and Course 2: The Story of God",
    body:
      "Foundations of the Faith was always meant to lead on to something further. The new growth tract at /track lets you keep going deeper once you've completed Foundations. Course 2, The Story of God, is now live, with twelve weeks through Scripture's one big story (Creation, Fall, Israel, Christ, the Church, the New Creation). Each future course will build on the one before it, and the tract will keep growing.",
    links: [
      { label: "The growth tract", href: "/track" },
      { label: "Course 2 · The Story of God", href: "/track/story-of-god" },
    ],
  },
  {
    date: "2026-05-18",
    title: "Cohorts: walk Foundations together",
    body:
      "Foundations was written for five to eight believers to walk together. Create a cohort and share the six-letter code, and your group can go through the twelve weeks side by side. Progress for each week is posted to the cohort grid, and the group shares one prayer thread. Your personal Secret Place, journal, and notes are still kept only on this device.",
    links: [
      { label: "Cohorts", href: "/cohort" },
      { label: "Lead a cohort well", href: "/course/lead" },
    ],
  },
  {
    date: "2026-05-17",
    title: "The Sabbath letter",
    body:
      "Once a week, ScriptureID reads your week back to you in a letter rather than a dashboard. The letter is put together on this device from your journal, prayers, Foundations weeks, examens, fasts, sermons, healing intercession, and the verses you've been hiding in your heart.",
    links: [
      { label: "Open this week's letter", href: "/sabbath/letter" },
    ],
  },
  {
    date: "2026-05-16",
    title: "Reading plan certificates",
    body:
      "When you finish John in 30 Days, the Psalms in 30, the Sermon on the Mount in 7, or the NT in 90, a certificate is now waiting for you. You can print it or save it, or give it to whoever walked the plan with you.",
    links: [{ label: "Reading plans", href: "/read" }],
  },
  {
    date: "2026-05-15",
    title: "Today's liturgical day",
    body:
      "The /today header now shows the day's feast or season (Advent, Lent, Easter, Pentecost, and every saint's day) in place of the old Language tile, so you can follow the Church's calendar through the year.",
  },
  {
    date: "2026-05-14",
    title: "A theme-aware journal, a pace-aware course, and a momentum strip",
    body:
      "As you write a journal entry, past entries that share its themes, such as father, work, or return, now come up under 'You've been here before'. The Foundations course eases its nudge when you've drifted and points you deeper when you're racing ahead. /me now shows a 14-day momentum strip that keeps no streaks and never shames you.",
    links: [
      { label: "Open Secret Place", href: "/secret-place" },
      { label: "Your walk", href: "/me" },
    ],
  },
  {
    date: "2026-05-13",
    title: "Spaced-repetition memory, auto-resume, and auto-mark-done",
    body:
      "Memory verses now schedule their own reviews: after 1 day, then 2, 5, and 30 days. /me has a 'resume where you left off' card, and Foundations course days are checked off automatically once you've actually sat with them.",
    links: [{ label: "Memory trainer", href: "/memory" }],
  },
  {
    date: "2026-05-12",
    title: "Foundations: a sticky table of contents, share cards, and a yearly reminder",
    body:
      "Every Foundations week now has a table of contents that stays in view as you scroll. Each completed week has a card you can share, with its memory verse on it. A year after you finish the course, the platform will invite you to walk it again, since a second pass deepens what's already there.",
    links: [{ label: "Foundations of the Faith", href: "/course" }],
  },
  {
    date: "2026-05-11",
    title: "Foundations of the Faith, a 12-week course",
    body:
      "This is a complete, ecumenical 12-week course for new believers and for any believer who wants to go back over the foundations. Each week has an anchor scripture, seven days of reading, a long-form lesson, voices from across the centuries, views from several traditions on contested questions, an 8-question quiz, and a journal prompt. Passing the final exam earns a certificate.",
    links: [
      { label: "Begin Foundations", href: "/course" },
      { label: "Lead a cohort", href: "/course/lead" },
    ],
  },
];

export function latestChangelogDate(): string {
  return CHANGELOG[0]?.date ?? "";
}
