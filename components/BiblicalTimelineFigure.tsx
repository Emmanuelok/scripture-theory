"use client";

import StoryWindows from "@/components/figure-utils/StoryWindows";

// ─── The biblical timeline ─────────────────────────────────────
// Eleven eras as eleven windows. The row climbs to the Cross, the hinge of
// history, and comes down again to the day we are living in.

type Era = { id: string; glass: string; rise: number; short: string; range: string; title: string; blurb: string };

const ERAS: Era[] = [
  { id: "before-time", glass: "eternity", rise: 0,     short: "Eternity past",     range: "Before time",                  title: "The eternal Son",            blurb: "Before there was a universe to date, the Father loved the Son in the Spirit." },
  { id: "creation", glass: "creation", rise: 0.1,        short: "Creation",          range: "Genesis 1–11",                 title: "Creation & the Fall",        blurb: "God speaks and the universe comes to be. Humans are made in His image, and the long ache of redemption begins." },
  { id: "patriarchs", glass: "tent", rise: 0.2,      short: "Patriarchs",        range: "c. 2100–1700 B.C.",           title: "The promise to Abraham",     blurb: "God calls Abraham out of idolatrous Mesopotamia and promises him land, descendants and a blessing for the nations." },
  { id: "exodus", glass: "red-sea", rise: 0.3,          short: "Exodus & Sinai",    range: "c. 1446 – 1406 B.C.",         title: "Egypt, Exodus, Sinai",       blurb: "Israel spends four hundred years in Egypt, and the story moves from a baby in a basket to the Passover and the Law given on a mountain on fire." },
  { id: "judges-kings", glass: "crown", rise: 0.42,    short: "Judges & Kings",    range: "c. 1400 – 586 B.C.",          title: "Joshua, Judges, Kings",      blurb: "Israel enters the land, David is anointed and God promises him an everlasting throne. Then the kingdom rises, splits and falls." },
  { id: "prophets", glass: "coal", rise: 0.54,        short: "The Prophets",      range: "c. 850 – 430 B.C.",           title: "The Prophets",               blurb: "Through collapse and exile, prophets thunder against idolatry and see further than they say, glimpsing a Servant and a King born in Bethlehem." },
  { id: "return", glass: "rebuilt", rise: 0.68,          short: "Return",            range: "538 – 432 B.C.",               title: "Return & the second temple", blurb: "Persia lets the exiles go home, where Ezra teaches the Law and Nehemiah rebuilds the wall. Malachi closes the Old Testament." },
  { id: "the-silence", glass: "quiet", rise: 0.84,     short: "The Silence",       range: "c. 430 – 4 B.C.",              title: "Four hundred silent years",  blurb: "No prophet speaks, and power passes from Persia to Greece to Rome. Meanwhile the Septuagint readies the Greek that will carry the gospel." },
  { id: "advent", glass: "calvary", rise: 1,          short: "Christ",            range: "c. 6/4 B.C. – A.D. 30/33",    title: "The coming of Christ",       blurb: "The Word becomes flesh. He spends thirty years out of sight and three in public ministry, and then come the three days that change everything." },
  { id: "early-church", glass: "pentecost", rise: 0.55,    short: "Apostolic Church",  range: "A.D. 30 – c. 100",             title: "The apostolic Church",       blurb: "After Pentecost come the first martyrs and Paul's travels. The gospel reaches Rome and the New Testament is written." },
  { id: "until-He-comes", glass: "new-city", rise: 0.1,  short: "Until He comes",    range: "A.D. 95 — the Day",            title: "Until He comes",             blurb: "Two thousand years have passed and the story goes on. The Church has grown from a hundred and twenty in an upper room to billions across every nation." },
];

function readAbout(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
}

export default function BiblicalTimelineFigure() {
  return (
    <div className="mt-8">
      <StoryWindows
        label="The eleven eras of the Bible's story"
        noun="era"
        windows={ERAS.map((e) => ({
          id: e.id,
          name: e.short,
          glass: e.glass,
          rise: e.rise,
          eyebrow: e.range,
          title: e.title,
          body: (
            <>
              <p>{e.blurb}</p>
              <button type="button" onClick={() => readAbout(e.id)} className="btn btn-primary">
                Read about this era
              </button>
            </>
          ),
        }))}
        note="Jesus is the hinge of history, so the row climbs to Him. Dates in the Old Testament are the commonly given ones; scholars differ on the earliest."
      />
    </div>
  );
}
