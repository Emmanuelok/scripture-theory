import type { Season } from "@/lib/profile";
import quotations from "@/data/quotes/data-secret-prompts.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


// 40 contemplative prompts grouped by movement of the soul.
// Rotated daily by day-of-year. A few are season-aware.

export type Prompt = {
  id: string;
  movement: "listen" | "ask" | "remember" | "become" | "release";
  text: string;
  scripture?: { ref: string; text: string };
  seasons?: Season[]; // surface preferentially for these seasons
};

export const PROMPTS: Prompt[] = [
  // ─── LISTENING ───
  {
    id: "listen-1",
    movement: "listen",
    text: "What is one verse the Spirit has been bringing back to your mind this week? Sit with it for a while, then write what it might be saying.",
    scripture: { ref: "John 14:26", text: bible("John 14:26 | But the … Holy Spirit || will teach … told you") },
  },
  {
    id: "listen-2",
    movement: "listen",
    text: "Where did you sense God's nearness yesterday, even as a small whisper? Name it before Him now.",
    scripture: { ref: "Psalm 16:11", text: bible("Psalm 16:11 | You will fill me with joy in Your presence") },
  },
  {
    id: "listen-3",
    movement: "listen",
    text: "What conviction has been quietly knocking at the door of your heart? Open the door and tell Him about it.",
    scripture: { ref: "Revelation 3:20", text: bible("Revelation 3:20 | Behold, I … and knock") },
  },
  {
    id: "listen-4",
    movement: "listen",
    text: "If Jesus were sitting across from you right now with a cup of coffee, what would He say?",
    scripture: { ref: "Revelation 3:20", text: bible("Revelation 3:20 | If anyone … with him") },
    seasons: ["waiting", "listening"],
  },
  {
    id: "listen-5",
    movement: "listen",
    text: "Be still for two minutes before writing anything, then write down one sentence that surfaces.",
    scripture: { ref: "Psalm 46:10", text: bible("Psalm 46:10 | Be still … am God") },
    seasons: ["resting", "listening"],
  },
  {
    id: "listen-6",
    movement: "listen",
    text: "What scripture have you been avoiding? Open it and sit with it without commentary.",
  },
  {
    id: "listen-7",
    movement: "listen",
    text: "What is the longing of your heart today, beneath all the surface noise?",
    scripture: { ref: "Psalm 42:1", text: bible("Psalm 42:1") },
  },
  {
    id: "listen-8",
    movement: "listen",
    text: "Which line of the Lord's Prayer is most alive in you today? Stay with it for a while.",
  },

  // ─── ASKING ───
  {
    id: "ask-1",
    movement: "ask",
    text: "What is your boldest, most honest request to the Father today? Ask it without softening.",
    scripture: { ref: "Hebrews 4:16", text: bible("Hebrews 4:16 | Let us … with confidence") },
  },
  {
    id: "ask-2",
    movement: "ask",
    text: "Where do you need wisdom right now? Ask the Father, who gives generously and without reproach.",
    scripture: { ref: "James 1:5", text: bible("James 1:5 | Now if … finding fault") },
  },
  {
    id: "ask-3",
    movement: "ask",
    text: "Who in your life needs Christ today? Pray for them by name.",
    seasons: ["called", "growing"],
  },
  {
    id: "ask-4",
    movement: "ask",
    text: "What are you afraid to ask God for because you're afraid of the answer? Bring it anyway.",
    seasons: ["waiting", "wrestling"],
  },
  {
    id: "ask-5",
    movement: "ask",
    text: bible("Psalm 51:10"),
    scripture: { ref: "Psalm 51:10", text: bible("Psalm 51:10") },
  },
  {
    id: "ask-6",
    movement: "ask",
    text: "Where do you need the Lord's hand on the people you love? Pray for each by name.",
  },
  {
    id: "ask-7",
    movement: "ask",
    text: "What burden are you carrying that you have not yet put down? Cast it on Him.",
    scripture: { ref: "1 Peter 5:7", text: bible("1 Peter 5:7") },
  },
  {
    id: "ask-8",
    movement: "ask",
    text: "What injustice has been weighing on you? Bring it to the Judge of all the earth.",
    scripture: { ref: "Genesis 18:25", text: bible("Genesis 18:25 | Will not … is right") },
  },

  // ─── REMEMBERING ───
  {
    id: "remember-1",
    movement: "remember",
    text: "Name three good gifts from God in the last week, small or large, and be specific.",
    scripture: { ref: "James 1:17", text: bible("James 1:17 | Every good … from above") },
  },
  {
    id: "remember-2",
    movement: "remember",
    text: "What is one answered prayer you can give thanks for today?",
  },
  {
    id: "remember-3",
    movement: "remember",
    text: "Recall the day Jesus became real to you. Where were you? What was He saying?",
  },
  {
    id: "remember-4",
    movement: "remember",
    text: "Who is one person whose love for Christ shaped you? Thank God for them by name.",
  },
  {
    id: "remember-5",
    movement: "remember",
    text: "What is one promise of God you have seen Him keep in your life?",
    scripture: { ref: "Joshua 23:14", text: bible("Joshua 23:14 | ^not one … has failed") },
  },
  {
    id: "remember-6",
    movement: "remember",
    text: "Write three sentences that begin with 'Lord, you have been...'",
    scripture: { ref: "Psalm 90:1", text: bible("Psalm 90:1") },
  },
  {
    id: "remember-7",
    movement: "remember",
    text: "What season is now behind you that the Lord brought you through? Name what He did.",
    seasons: ["restoring", "joyful"],
  },
  {
    id: "remember-8",
    movement: "remember",
    text: "What scripture has the Lord used to comfort you in the past? Read it again now.",
  },

  // ─── BECOMING ───
  {
    id: "become-1",
    movement: "become",
    text: "Which fruit of the Spirit feels most distant from you today? Ask the Spirit to begin growing it.",
    scripture: { ref: "Galatians 5:22–23", text: bible("Galatians 5:22-23 | But the … self-control") },
  },
  {
    id: "become-2",
    movement: "become",
    text: "Who is the Christ-formed person you want to be ten years from now? Write one sentence describing them.",
  },
  {
    id: "become-3",
    movement: "become",
    text: "What is one small obedience you have been postponing? Take a step today.",
    scripture: { ref: "James 1:22", text: bible("James 1:22") },
  },
  {
    id: "become-4",
    movement: "become",
    text: "Where do you need to die a little this week so Christ can live a little more?",
    scripture: { ref: "Galatians 2:20", text: bible("Galatians 2:20 | I have … lives in me") },
  },
  {
    id: "become-5",
    movement: "become",
    text: "Which beatitude is your Father working into you this season? Notice it.",
    scripture: { ref: "Matthew 5:3", text: bible("Matthew 5:3") },
  },
  {
    id: "become-6",
    movement: "become",
    text: "What one practice is the Lord asking you to start this season? It might be Scripture, prayer, Sabbath, generosity, or service.",
    seasons: ["growing", "called"],
  },
  {
    id: "become-7",
    movement: "become",
    text: "Who could you serve in secret this week, without anyone knowing?",
    scripture: { ref: "Matthew 6:3–4", text: bible("Matthew 6:3-4 | ^do not … in secret") },
  },
  {
    id: "become-8",
    movement: "become",
    text: "What conversation has the Lord been preparing you for? Pray for grace and courage.",
  },

  // ─── RELEASING ───
  {
    id: "release-1",
    movement: "release",
    text: "Who do you need to forgive? Even one syllable of forgiveness is a beginning. Speak it now to the Father.",
    scripture: { ref: "Matthew 6:14", text: bible("Matthew 6:14") },
    seasons: ["wrestling", "grieving"],
  },
  {
    id: "release-2",
    movement: "release",
    text: "What sin have you been carrying that you have not yet brought into the light? Confess it now, because He is faithful and just.",
    scripture: { ref: "1 John 1:9", text: bible("1 John 1:9") },
  },
  {
    id: "release-3",
    movement: "release",
    text: "What anxiety has been sitting on your chest? Name it specifically, then leave it on this page.",
    scripture: { ref: "Philippians 4:6–7", text: bible("Philippians 4:6") },
    seasons: ["wrestling"],
  },
  {
    id: "release-4",
    movement: "release",
    text: "What outcome have you been gripping too tightly? Open your hand and tell Him so.",
    scripture: { ref: "Proverbs 16:9", text: bible("Proverbs 16:9") },
  },
  {
    id: "release-5",
    movement: "release",
    text: "What grief is still unspoken? Tell Him, because He keeps your tears in a bottle.",
    scripture: { ref: "Psalm 56:8", text: bible("Psalm 56:8") },
    seasons: ["grieving"],
  },
  {
    id: "release-6",
    movement: "release",
    text: "What identity have you been clinging to that is not 'beloved'? Lay it down and receive His name for you instead.",
    scripture: { ref: "1 John 3:1", text: bible("1 John 3:1 | Behold what … of God") },
  },
  {
    id: "release-7",
    movement: "release",
    text: "What part of your day are you trying to control? Confess it, and trust the One who holds the sun in His hand.",
    scripture: { ref: "Psalm 31:15", text: bible("Psalm 31:15 | My times … Your hands") },
  },
  {
    id: "release-8",
    movement: "release",
    text: "What old story about yourself are you ready to stop believing? Write the new one He has spoken.",
    seasons: ["restoring", "growing"],
  },
];

export const SEASONS: { id: Season; label: string; blurb: string; verse: string }[] = [
  { id: "waiting", label: "Waiting", blurb: "Something has not arrived yet, but He has not forgotten.", verse: "Psalm 27:14" },
  { id: "wrestling", label: "Wrestling", blurb: "Like Jacob, you are wrestling with the Lord. Hold on for the blessing.", verse: "Genesis 32:26" },
  { id: "growing", label: "Growing", blurb: "He is forming Christ in you, so pay attention.", verse: "Galatians 4:19" },
  { id: "grieving", label: "Grieving", blurb: "Jesus wept too. Come to the One who keeps your tears.", verse: "Psalm 56:8" },
  { id: "joyful", label: "Joyful", blurb: "This is a season of gladness. Receive it and give thanks.", verse: "Psalm 16:11" },
  { id: "called", label: "Called", blurb: "He has put something in your hands, so walk forward with it.", verse: "Isaiah 6:8" },
  { id: "restoring", label: "Restoring", blurb: "He is making what was broken whole, so let Him.", verse: "Joel 2:25" },
  { id: "resting", label: "Resting", blurb: "This is a Sabbath season. Receive His rest without guilt.", verse: "Matthew 11:28" },
  { id: "listening", label: "Listening", blurb: "You are tuning your ear to the Father's voice.", verse: "1 Samuel 3:9" },
  { id: "surrendering", label: "Surrendering", blurb: "You are laying down what was never yours to carry.", verse: "Luke 22:42" },
];

export function todaysPrompt(season?: Season, base = new Date()): Prompt {
  const start = Date.UTC(base.getUTCFullYear(), 0, 0);
  const here = Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate());
  const day = Math.floor((here - start) / 86400000);

  // If a season is set, prefer prompts that match it.
  if (season) {
    const seasonal = PROMPTS.filter((p) => p.seasons?.includes(season));
    if (seasonal.length > 0) return seasonal[day % seasonal.length];
  }
  return PROMPTS[day % PROMPTS.length];
}
