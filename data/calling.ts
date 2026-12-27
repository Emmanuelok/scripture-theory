// ─── Calling Discernment ─────────────────────────────────────
// Christians have two callings: the universal call to follow Jesus
// (which all believers share), and the particular call to a specific
// life, vocation, place, and people (which differs). This walk
// addresses the particular — for those wrestling with vocation,
// ministry, a move, a marriage, a career change.

import type { CallingNote } from "@/lib/profile";
import quotations from "@/data/quotes/data-calling.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const callingFoundations = [
  {
    title: "Your first calling is to be a Christian.",
    body: `Before any vocation or ministry, you are called to belong to Jesus, and if that is not settled, nothing else can be. Romans 1:6 speaks of those '${bible("Romans 1:6 | called to … Jesus Christ")}'`,
  },
  {
    title: "Vocation is broader than ministry.",
    body: "The work of a baker, a mother, a software engineer, or a pastor is a calling when it is done unto the Lord (Col 3:23-24). 'Christian' is not a job category; it shapes every job.",
  },
  {
    title: "God speaks through many channels.",
    body: "He speaks through Scripture, the Spirit's inward witness, the wise counsel of mature believers, your wiring and gifts, open and closed doors, and the world's needs, taken together.",
  },
  {
    title: "Calling is confirmed, not just felt.",
    body: "A feeling alone is not a calling. Confirmation comes through the Body, through fruit, and through obedient first steps. The Lord rarely gives the whole road, only the next bend.",
  },
];

export const callingSteps: { step: CallingNote["step"]; n: string; name: string; prompt: string; scripture: { ref: string; text: string }; }[] = [
  {
    step: "love",
    n: "1",
    name: "What you love",
    prompt:
      "What stirs deep joy in you, the kind that feels close to God's pleasure? What kind of person are you most yourself with? What work, even unpaid, makes time disappear?",
    scripture: { ref: "Psalm 37:4", text: bible("Psalm 37:4") },
  },
  {
    step: "wired",
    n: "2",
    name: "How you're wired",
    prompt:
      "What are your spiritual gifts (see /gifts), your natural strengths, and your weaknesses? What is your story? God called Moses out of his stutter, Paul out of his learning, and Peter out of his impulsiveness, and He uses all of you.",
    scripture: { ref: "Psalm 139:13-16", text: bible("Psalm 139:13-15 | For You … mother’s womb || My frame … not hidden") },
  },
  {
    step: "world",
    n: "3",
    name: "The world's need you see",
    prompt:
      "What injustice, lack, or longing in the world will not leave you alone? Where do you weep, get angry, or refuse to look away? Frederick Buechner wrote that the place God calls you is where your deep gladness meets the world's deep hunger.",
    scripture: { ref: "Isaiah 6:8", text: bible("Isaiah 6:8") },
  },
  {
    step: "word",
    n: "4",
    name: "Scriptures that have spoken",
    prompt:
      "What passages have followed you in this season, and what verse keeps surfacing? Write them down. They are part of God's voice over your life, to be weighed against the rest of His Word.",
    scripture: { ref: "Psalm 119:105", text: bible("Psalm 119:105") },
  },
  {
    step: "wise",
    n: "5",
    name: "The counsel of the wise",
    prompt:
      "Whom have you asked, and whom should you ask? Name at least two mature believers, such as pastors, mentors, or an older saint, and be specific. Listen for 'yes,' 'wait,' and 'no' alike.",
    scripture: { ref: "Proverbs 15:22", text: bible("Proverbs 15:22") },
  },
  {
    step: "yes",
    n: "6",
    name: "What you sense He is saying",
    prompt:
      "Bring it all into His presence. After listening to what you love, how you're wired, the world's need, the Word, and the counsel of the wise, what do you sense the Lord is inviting you toward? Hold it gently and submit it to be tested.",
    scripture: { ref: "Romans 12:1-2", text: bible("Romans 12:1-2 | I urge … pleasing to God || Then you … will of God") },
  },
  {
    step: "next",
    n: "7",
    name: "The next obedient step",
    prompt:
      "You don't need the whole road, only the next step. What can you do this week to walk in the direction of what you've sensed? It might be a conversation, a class, or a first attempt. We learn our calling in motion rather than in theory.",
    scripture: { ref: "Psalm 119:133", text: bible("Psalm 119:133") },
  },
];

export const callingClose = {
  scripture: bible("1 Thessalonians 5:24"),
  prayer:
    "Father, You called me before I was born and You will keep calling me until I see Your face. Make me faithful in what You have already given. Open my ears to what You are saying. Send me where You will. In Jesus' name, amen.",
};
