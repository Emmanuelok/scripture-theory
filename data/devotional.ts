/**
 * Daily devotional entries — written by Scripture Theory editorial.
 *
 * These are NOT excerpts from Spurgeon, Murray, or any other named author.
 * They are short, original, Scripture-anchored meditations meant to point
 * the reader to Christ. The day-of-year rotation gives the reader a
 * different one each day; the same entry repeats once a month.
 *
 * Verse texts are quoted in the public-domain World English Bible (WEB)
 * unless noted otherwise.
 */

import quotations from "@/data/quotes/data-devotional.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export type DevotionalEntry = {
  title: string;
  reference: string; // e.g. "Psalm 23:1"
  bookId?: string;
  chapter?: number;
  verse?: number;
  verseText: string;
  body: string;
  prayer: string;
};

export const devotional: DevotionalEntry[] = [
  {
    title: "He is not far",
    reference: "Acts 17:27",
    bookId: "acts",
    chapter: 17,
    verse: 27,
    verseText:
      bible("Acts 17:27 WEB"),
    body: "Perhaps curiosity brought you to this page today, or heartache, habit, or hope. Whatever it was, Paul's words on Mars Hill still stand. The God who made the galaxies is not aloof. He is near to the broken and to the seeker, and near even to the person who is sure He is not real. Reach out to Him, because He is closer than you think.",
    prayer: "Lord, if You are real, make Yourself known to me today. I am reaching out. Amen.",
  },
  {
    title: "Come to Me",
    reference: "Matthew 11:28",
    bookId: "matthew",
    chapter: 11,
    verse: 28,
    verseText:
      bible("Matthew 11:28 WEB"),
    body: "Jesus does not say, \"Fix yourself and then come.\" He says, \"Come.\" Being weighed down doesn't disqualify you, because the heavily burdened are exactly the people He calls. Whatever you are dragging today, drag it to Him. Rest is not a technique you learn but a Person you come to.",
    prayer: "Jesus, I come to You with everything I am carrying. Give me Your rest. Amen.",
  },
  {
    title: "The fear of the Lord",
    reference: "Proverbs 9:10",
    bookId: "proverbs",
    chapter: 9,
    verse: 10,
    verseText:
      bible("Proverbs 9:10 WEB"),
    body: "Wisdom does not begin in a library or a TED talk but on the floor, face down before the One who made you. To fear the Lord is to know who is God and who is not. That single piece of clarity reorders every other decision you will make today.",
    prayer: "Father, teach me to fear You rightly — and so to walk wisely. Amen.",
  },
  {
    title: "Streams in the desert",
    reference: "Isaiah 43:19",
    bookId: "isaiah",
    chapter: 43,
    verse: 19,
    verseText:
      bible("Isaiah 43:19 WEB"),
    body: "Wildernesses lie to you. They say that nothing grows here, that no one is coming, and that the way forward is sealed, but God says otherwise. Where you see scorched ground, He sees the line of a river that has not yet appeared. So keep walking, because the water is on its way.",
    prayer: "Lord, in the dry places of my life, open up rivers. Amen.",
  },
  {
    title: "Cast it on Him",
    reference: "1 Peter 5:7",
    bookId: "1peter",
    chapter: 5,
    verse: 7,
    verseText: bible("1 Peter 5:7 WEB"),
    body: "Peter does not tell you to share your worries, process them, or journal about them. He says cast them, which means hurling them off yourself and onto Him. Peter's reason is breathtaking: He cares for you. The Sovereign of the universe is bent toward you in tenderness today.",
    prayer: "Father, I throw it all on You. Catch what I cannot hold. Amen.",
  },
  {
    title: "Be still",
    reference: "Psalm 46:10",
    bookId: "psalms",
    chapter: 46,
    verse: 10,
    verseText:
      bible("Psalm 46:10 WEB"),
    body: "The Hebrew is closer to \"cease striving\": drop your hands, stop the fight, and let go. Stillness is not laziness but the posture of someone who has finally remembered who God is. He is being exalted in the nations whether or not you are striving, so sit down and rest in that.",
    prayer: "God, I cease. I let You be God. Quiet my soul. Amen.",
  },
  {
    title: "The blood that speaks better",
    reference: "Hebrews 12:24",
    bookId: "hebrews",
    chapter: 12,
    verse: 24,
    verseText:
      bible("Hebrews 12:24 WEB"),
    body: "Abel's blood cried out for justice, but Jesus' blood cries out for mercy. In both cases a life was unjustly poured out, yet the verdict is reversed because the Voice is the Son's. When the enemy reminds you of your past, listen to the louder Voice on the cross.",
    prayer: "Jesus, drown the accuser's voice in the sound of Your blood. Amen.",
  },
  {
    title: "Search me, O God",
    reference: "Psalm 139:23–24",
    bookId: "psalms",
    chapter: 139,
    verse: 23,
    verseText:
      bible("Psalm 139:23-24 WEB"),
    body: "David does not pray, \"Help me hide,\" but \"Search me.\" The Christian life is the slow surrender of the rooms we kept locked. Whatever room you are still defending today, invite Him in. The Light is here to set you free, not to shame you.",
    prayer: "Search me, Lord. I unlock every door. Lead me in the everlasting way. Amen.",
  },
  {
    title: "He delights in you",
    reference: "Zephaniah 3:17",
    bookId: "zephaniah",
    chapter: 3,
    verse: 17,
    verseText:
      bible("Zephaniah 3:17 WEB"),
    body: "Read it twice: the God of armies is singing over you. Most of us imagine that God merely puts up with us, but Scripture says He sings. If your picture of the Father is a tight-lipped accountant, this verse is here to demolish it. Let Him love you today.",
    prayer: "Father, sing over me. Let me hear it in the quiet. Amen.",
  },
  {
    title: "The lamp",
    reference: "Psalm 119:105",
    bookId: "psalms",
    chapter: 119,
    verse: 105,
    verseText:
      bible("Psalm 119:105 WEB"),
    body: "A lamp does not floodlight the next decade; it lights the next step. If you are anxious about a season you cannot see yet, that is because God gave you a lamp rather than a stadium light. Take the next step in obedience, and He will show you the one after that.",
    prayer: "Lord, light up the step in front of me. I'll trust You for the rest. Amen.",
  },
  {
    title: "A new creation",
    reference: "2 Corinthians 5:17",
    bookId: "2corinthians",
    chapter: 5,
    verse: 17,
    verseText:
      bible("2 Corinthians 5:17 WEB"),
    body: "You are not your worst day or your last sin. If you are in Christ, you are something the universe has not seen before: a person remade. Live today from who you are now becoming, not from what you were trying to escape.",
    prayer: "Jesus, You have made me new. Help me walk like it. Amen.",
  },
  {
    title: "He will hold you fast",
    reference: "John 10:28",
    bookId: "john",
    chapter: 10,
    verse: 28,
    verseText:
      bible("John 10:28 WEB"),
    body: "Your grip on Jesus shakes, but His grip on you does not. Eternal life is not a probationary deal you can blow on a bad week. It is a hand the cross has scarred shut around you. Rest there today.",
    prayer: "Shepherd, thank You that no one — including me — can pry me out of Your hand. Amen.",
  },
  {
    title: "Bear one another's burdens",
    reference: "Galatians 6:2",
    bookId: "galatians",
    chapter: 6,
    verse: 2,
    verseText:
      bible("Galatians 6:2 WEB"),
    body: "The Christian life is not a solo sport. Somewhere today, a brother or sister is carrying more than they can lift. Ask the Lord whose load you can step under, and then text them, call them, or bring them a meal. The body of Christ is meant to be felt, not just believed.",
    prayer: "Lord, show me whose burden I am to share today, and give me courage to do it. Amen.",
  },
  {
    title: "Joy in the morning",
    reference: "Psalm 30:5",
    bookId: "psalms",
    chapter: 30,
    verse: 5,
    verseText:
      bible("Psalm 30:5 WEB | Weeping may … the morning"),
    body: "If you are still in the night, this verse does not deny what you are feeling, but it refuses to let the night write the ending. Your tears are real, and so is joy, and in the economy of God joy gets the final word. Hold on.",
    prayer: "Father, even in the night, I trust the morning is Yours. Amen.",
  },
  {
    title: "It is finished",
    reference: "John 19:30",
    bookId: "john",
    chapter: 19,
    verse: 30,
    verseText:
      bible("John 19:30 WEB"),
    body: "In English it is three words, but in Greek it is one: tetelestai, \"paid in full.\" The debt you cannot pay was settled on a Roman cross before you were born. Stop trying to add to the receipt. The work is done, so receive it.",
    prayer: "Jesus, thank You. There is nothing left for me to pay. Amen.",
  },
  {
    title: "Walk in the Spirit",
    reference: "Galatians 5:16",
    bookId: "galatians",
    chapter: 5,
    verse: 16,
    verseText:
      bible("Galatians 5:16 WEB"),
    body: "Sanctification is not gritting your teeth harder against sin but walking, step by step, in step with the Spirit. The flesh starves when the Spirit is fed. What will you feed today?",
    prayer: "Holy Spirit, I yield. Walk me through this day. Amen.",
  },
  {
    title: "All things",
    reference: "Romans 8:28",
    bookId: "romans",
    chapter: 8,
    verse: 28,
    verseText:
      bible("Romans 8:28 WEB"),
    body: "The verse never said that all things are good. It says God is sovereign enough to weave even the things that should not have happened to you into something redemptive. You don't have to call evil good, but you can call God good in the middle of it.",
    prayer: "Sovereign Lord, weave even this into something good. I trust You with the loom. Amen.",
  },
  {
    title: "A bruised reed",
    reference: "Matthew 12:20",
    bookId: "matthew",
    chapter: 12,
    verse: 20,
    verseText:
      bible("Matthew 12:20 WEB"),
    body: "If your faith feels fragile today, like a reed already cracked or a wick barely smoking, this is the Messiah you have. He will not snap the reed to put it out of its misery but will mend it, and instead of stamping out the spark He will fan it. Bring Him your weak places.",
    prayer: "Tender Christ, I bring You my bruised places. Bind them up. Amen.",
  },
  {
    title: "Greater is He",
    reference: "1 John 4:4",
    bookId: "1john",
    chapter: 4,
    verse: 4,
    verseText:
      bible("1 John 4:4 WEB"),
    body: "Whatever you are up against, whether a habit, a fear, the accuser, or the news cycle, the One inside you is greater. You are fighting from the victory, not for it, so live today out of that math.",
    prayer: "Spirit of the living God, You are in me, and You are greater and stronger. Win this day through me. Amen.",
  },
  {
    title: "The Lord is my Shepherd",
    reference: "Psalm 23:1",
    bookId: "psalms",
    chapter: 23,
    verse: 1,
    verseText:
      bible("Psalm 23:1 WEB"),
    body: "David did not say, \"The Lord gives me a shepherd.\" The Lord Himself takes the staff, and sheep lack nothing with a shepherd like this one. Name whatever you feel the lack of today, and watch Him fill it in His way and in His time.",
    prayer: "Shepherd of my soul, lead me. I have everything I need in You. Amen.",
  },
  {
    title: "Pray without ceasing",
    reference: "1 Thessalonians 5:17",
    bookId: "1thessalonians",
    chapter: 5,
    verse: 17,
    verseText: "Pray without ceasing.",
    body: "These three words change everything. Prayer is not a bell rung at the start of a meeting but the air the believer breathes. Today, talk to Him on the bus, at the sink, between meetings, and in the silence. The Father is listening on every channel.",
    prayer: "Father, teach me to live my whole day as a conversation with You. Amen.",
  },
  {
    title: "The Word became flesh",
    reference: "John 1:14",
    bookId: "john",
    chapter: 1,
    verse: 14,
    verseText:
      bible("John 1:14 WEB"),
    body: "The infinite became finite, and the Author wrote Himself into the story. The eternal Word took on tongue and teeth so He could say to your face, \"I love you.\" If God came that close, no part of your life is too small to bring to Him.",
    prayer: "Jesus, Word made flesh, thank You for closing the distance. Amen.",
  },
  {
    title: "Renewed strength",
    reference: "Isaiah 40:31",
    bookId: "isaiah",
    chapter: 40,
    verse: 31,
    verseText:
      bible("Isaiah 40:31 WEB"),
    body: "Waiting on the Lord is not the same as waiting around. It is the active trust of someone who has stopped scrambling for what only God can supply. The strength you need today is in His reserves, not yours, so lift your eyes.",
    prayer: "Lord, I wait on You. Renew the strength I do not have. Amen.",
  },
  {
    title: "The fellowship of His suffering",
    reference: "Philippians 3:10",
    bookId: "philippians",
    chapter: 3,
    verse: 10,
    verseText:
      bible("Philippians 3:10 WEB"),
    body: "We long for the power of His resurrection, but Paul names a second longing that most of us avoid: the fellowship of His sufferings. There is a closeness with Christ that only comes by sharing in His cross. If you are suffering today, you are not far from Him but nearer than ever.",
    prayer: "Jesus, in my suffering, draw me closer to You than I have ever been. Amen.",
  },
  {
    title: "Free indeed",
    reference: "John 8:36",
    bookId: "john",
    chapter: 8,
    verse: 36,
    verseText:
      bible("John 8:36 WEB"),
    body: "The world offers freedom from things, but Jesus offers freedom for something: for joy, holiness, and love, and for the kind of life you were made to live. The chains you have struggled against for years can fall in a moment if you bring them to Him. Ask Him for that freedom today.",
    prayer: "Son of God, set me free where I am still bound. Make me free indeed. Amen.",
  },
  {
    title: "I am with you always",
    reference: "Matthew 28:20",
    bookId: "matthew",
    chapter: 28,
    verse: 20,
    verseText:
      bible("Matthew 28:20 WEB | Behold, I … the age"),
    body: "This is the last sentence Jesus spoke before ascending, and it is the first promise He wants ringing in your ears. Wherever you have to go today, He goes, and whatever you have to face, He faces with you. He is with you, and not just on call.",
    prayer: "Immanuel, thank You that I am not alone in any room I will walk into today. Amen.",
  },
  {
    title: "Forgiven much, loves much",
    reference: "Luke 7:47",
    bookId: "luke",
    chapter: 7,
    verse: 47,
    verseText:
      bible("Luke 7:47 WEB"),
    body: "If your love for Jesus feels small, the reason is not that you have sinned too little. It is that you have not yet seen how much He has forgiven. Sit with the size of the debt that was cancelled, and then watch what rises up in you.",
    prayer: "Jesus, show me the depth of my pardon, that I may rise loving You with everything. Amen.",
  },
  {
    title: "Cast down, not destroyed",
    reference: "2 Corinthians 4:8–9",
    bookId: "2corinthians",
    chapter: 4,
    verse: 8,
    verseText:
      bible("2 Corinthians 4:8-9 WEB"),
    body: "Paul does not pretend the pressure is not there, but he refuses to let it have the last word. He is pressed but not crushed, knocked down but not finished. If you are in any of these clauses today, finish the verse. The \"yet not\" is the gospel.",
    prayer: "Lord, hold me up under the weight. Carry me where I cannot stand. Amen.",
  },
  {
    title: "Love one another",
    reference: "John 13:34",
    bookId: "john",
    chapter: 13,
    verse: 34,
    verseText:
      bible("John 13:34 WEB"),
    body: "The new commandment is not new in its subject, since Leviticus already said to love your neighbor. What is new is the measure: as I have loved you. The cross sets the standard. Today, love someone the way Jesus loved you when you were unlovable.",
    prayer: "Jesus, fill me with Your love so I can spend it on someone today. Amen.",
  },
  {
    title: "Maranatha",
    reference: "Revelation 22:20",
    bookId: "revelation",
    chapter: 22,
    verse: 20,
    verseText:
      bible("Revelation 22:20 WEB"),
    body: "The Bible ends with a prayer, and the same prayer should end every day: yes, come. Come to this city, to my family, and to my own tired heart. The story is not closed, and the King is coming back, so live ready.",
    prayer: "Amen. Even so, come, Lord Jesus. Amen.",
  },
  {
    title: "Hidden with Christ",
    reference: "Colossians 3:3",
    bookId: "colossians",
    chapter: 3,
    verse: 3,
    verseText: bible("Colossians 3:3 WEB"),
    body: "Your real self is not on display. It is not what your boss sees or what the comments say, or even what you see in the mirror. The truest thing about you is hidden, sealed inside Christ and inside the Father, where neither the world nor your worst day can reach it.",
    prayer: "Father, when I am loud or invisible, remind me that my real life is hidden with Christ. That is enough. Amen.",
  },
  {
    title: "Smaller than the gift",
    reference: "1 Corinthians 4:7",
    bookId: "1corinthians",
    chapter: 4,
    verse: 7,
    verseText:
      bible("1 Corinthians 4:7 WEB"),
    body: "Every gift in your hand came from somewhere outside you: your mind, your kindness, the door that opened, and the friend who stayed. Nothing you have is self-made. Faced honestly, that single truth melts pride and silences envy in the same breath. You can only receive what you cannot earn.",
    prayer: "Lord, thank You for what I did not give myself. Make me a generous receiver, a grateful steward. Amen.",
  },
  {
    title: "He restores my soul",
    reference: "Psalm 23:3",
    bookId: "psalms",
    chapter: 23,
    verse: 3,
    verseText: bible("Psalm 23:3 WEB"),
    body: "Notice the order: He restores first, and then He guides. You cannot follow the path until your soul has been put back together. If today feels frayed, do not strain but be still. The Shepherd is doing the restoring work that no app or willpower can do.",
    prayer: "Shepherd, restore the parts of me that are tired and torn. Then guide me. Amen.",
  },
  {
    title: "A spirit of power, love, and self-control",
    reference: "2 Timothy 1:7",
    bookId: "2timothy",
    chapter: 1,
    verse: 7,
    verseText:
      bible("2 Timothy 1:7 WEB"),
    body: "Fear is loud, but it is not from God. What He has given you is not a thunderclap of confidence, but three quieter things: power to do today's small obediences, love for the people in your line of sight, and self-control to say no to what is unworthy. That is more than enough.",
    prayer: "Father, drive out the spirit of fear. Fill me with the steady mind You have promised. Amen.",
  },
  {
    title: "Wait on the Lord",
    reference: "Isaiah 40:31",
    bookId: "isaiah",
    chapter: 40,
    verse: 31,
    verseText:
      bible("Isaiah 40:31 WEB"),
    body: "Waiting on God does not mean standing still. It means leaning the full weight of your hope on Someone who has never broken a promise. The eagle does not flap; he reads the rising air. So lean today, because the rising air is the Spirit beneath you.",
    prayer: "Lord, I cannot manufacture strength. I wait on You. Lift me on Your rising air. Amen.",
  },
  {
    title: "Take up your cross",
    reference: "Luke 9:23",
    bookId: "luke",
    chapter: 9,
    verse: 23,
    verseText:
      bible("Luke 9:23 WEB"),
    body: "In Jesus' mouth the cross was not a metaphor but an instrument of public death. To take up yours is to agree that the version of you who must be served, defended, and amplified must die every day. What rises in its place is freer than that small self ever was.",
    prayer: "Jesus, today I deny myself one small thing and follow You. Strengthen me to do it. Amen.",
  },
  {
    title: "He who began",
    reference: "Philippians 1:6",
    bookId: "philippians",
    chapter: 1,
    verse: 6,
    verseText:
      bible("Philippians 1:6 WEB"),
    body: "He started the work in you, and He will finish it. Your part is not to manufacture it, only to remain in the One who is doing it. If you have been a believer for forty days or forty years, the same hand is shaping you, and He does not abandon half-built things.",
    prayer: "Father, You began this. Finish what You started in me. I am not the builder. Amen.",
  },
  {
    title: "Cast your cares",
    reference: "1 Peter 5:7",
    bookId: "1peter",
    chapter: 5,
    verse: 7,
    verseText: bible("1 Peter 5:7 WEB"),
    body: "Casting is a verb of release rather than deposit. You do not slide your worries onto a shelf for safekeeping; you throw them to the one place they belong. What makes this possible is the second half of the verse: He cares. In the end, anxiety is a quiet doubt that the Father is paying attention, and He is.",
    prayer: "Father, I throw this day's weight onto You. Catch it. Catch me. Amen.",
  },
  {
    title: "Behold the Lamb",
    reference: "John 1:29",
    bookId: "john",
    chapter: 1,
    verse: 29,
    verseText:
      bible("John 1:29 WEB"),
    body: "John the Baptist's one job, in the end, was to point. He pointed away from himself and from the crowd's appetite for a show, and toward Jesus: look, the Lamb is here. Sin is not your final reality; the Lamb is. Whatever else demands your attention today, look at Him first.",
    prayer: "Lamb of God, take away my sin. I look to You first today. Amen.",
  },
  {
    title: "The God who sees",
    reference: "Genesis 16:13",
    bookId: "genesis",
    chapter: 16,
    verse: 13,
    verseText:
      bible("Genesis 16:13 WEB"),
    body: "Hagar is a slave, a runaway, and an outsider, and yet she is the first person in Scripture to name God. She calls Him El-Roi, the God who sees. If you feel unseen today by your family, your church, or your city, the One who matters is already looking, and He knows your name.",
    prayer: "El-Roi, You see me. That is enough. Walk with me today. Amen.",
  },
  {
    title: "Quiet and trust",
    reference: "Isaiah 30:15",
    bookId: "isaiah",
    chapter: 30,
    verse: 15,
    verseText:
      bible("Isaiah 30:15 WEB | For thus … in confidence"),
    body: "Israel wanted horses and fortresses, but God offered them quietness and trust. We reach for noise, plans, and leverage in the same way, and He still says to return, rest, be quiet, and trust. The world will tell you that is weakness, but it is the only kind of strength that does not run out.",
    prayer: "Lord, I have been loud and self-reliant. Return me to quietness and trust today. Amen.",
  },
  {
    title: "Living water",
    reference: "John 7:37",
    bookId: "john",
    chapter: 7,
    verse: 37,
    verseText:
      bible("John 7:37 WEB"),
    body: "Notice what Jesus does: instead of a quiet whisper, He stands up and shouts in the middle of a religious festival. He has watched a crowd try to drink from broken cisterns long enough. The invitation has not changed, so if you are thirsty, come and drink. He has not run out.",
    prayer: "Jesus, I am thirsty. I come. Pour into me what only You can give. Amen.",
  },
  {
    title: "Created for good works",
    reference: "Ephesians 2:10",
    bookId: "ephesians",
    chapter: 2,
    verse: 10,
    verseText:
      bible("Ephesians 2:10 WEB"),
    body: "You are not saved by your works, but you are saved for them. Somewhere in your day, God has already prepared a kindness, a conversation, a small obedience that has your name on it. Watch for it. You were made to walk into it.",
    prayer: "Father, open my eyes for the good work You have prepared for me today. Amen.",
  },
  {
    title: "The narrow door",
    reference: "Luke 13:24",
    bookId: "luke",
    chapter: 13,
    verse: 24,
    verseText:
      bible("Luke 13:24 WEB"),
    body: "Jesus does not pretend the door is wide. He says it is narrow, and the narrowness is Himself. You cannot drag your old gods, idols, and self-rule through it, because they will not fit. The good news is that the door is open. Strive to enter, and bring only what He will let you carry.",
    prayer: "Lord, narrow my life to fit Your door. Strip what You must. Amen.",
  },
  {
    title: "Better is one day",
    reference: "Psalm 84:10",
    bookId: "psalms",
    chapter: 84,
    verse: 10,
    verseText:
      bible("Psalm 84:10 WEB"),
    body: "A thousand days of comfort, prestige, or pleasure cannot match one day in the nearness of God. The psalmist would rather be a doorman in the temple than the king of every other house. Where would you rather be today? Aim for the door.",
    prayer: "Father, make my heart prefer Your courts. One day with You is more than enough. Amen.",
  },
  {
    title: "He must increase",
    reference: "John 3:30",
    bookId: "john",
    chapter: 3,
    verse: 30,
    verseText: bible("John 3:30 WEB"),
    body: "John the Baptist watched his ministry shrink, and he called it good. He understood his job: get smaller so Jesus could be seen clearly. That is also your job. Today, in one conversation, decide to become less visible so that Christ becomes more so.",
    prayer: "Jesus, increase. I will gladly decrease. Be seen through me today. Amen.",
  },
  {
    title: "Sown in tears",
    reference: "Psalm 126:5",
    bookId: "psalms",
    chapter: 126,
    verse: 5,
    verseText: bible("Psalm 126:5 WEB"),
    body: "If you are weeping while you work or parent, or while you pray for someone who will not return your calls, you are not wasting the tears. The Bible has a whole economy where tears are seed. The harvest is coming, and it will not match the size of what you put in.",
    prayer: "Lord, count my tears as seed. Bring in the harvest in Your time. Amen.",
  },
  {
    title: "Hidden manna",
    reference: "Revelation 2:17",
    bookId: "revelation",
    chapter: 2,
    verse: 17,
    verseText:
      bible("Revelation 2:17 WEB | To him … hidden manna"),
    body: "There is bread you can only eat by overcoming: hidden manna, sustenance the world does not know exists. Every act of faithfulness today opens you a little wider to it. Keep going, because He feeds those who keep walking.",
    prayer: "Jesus, feed me on the bread that only the faithful know. Sustain me today. Amen.",
  },
  {
    title: "Out of weakness",
    reference: "Hebrews 11:34",
    bookId: "hebrews",
    chapter: 11,
    verse: 34,
    verseText:
      bible("Hebrews 11:34 WEB"),
    body: "The hall of faith is a hall of weak people who were made strong. None of them started out competent, and none of them stopped trembling. God uses the weak through their weakness, not in spite of it. Bring Him your weakness today instead of your résumé.",
    prayer: "Father, You are not embarrassed by my weakness. Make me strong through You. Amen.",
  },
  {
    title: "The Spirit helps",
    reference: "Romans 8:26",
    bookId: "romans",
    chapter: 8,
    verse: 26,
    verseText:
      bible("Romans 8:26 WEB"),
    body: "If you have ever opened your mouth to pray and nothing came, the Spirit was already speaking for you. He prays with groans and sighs, with everything that lies beneath words. You are never praying alone, even when you don't know what to say.",
    prayer: "Spirit of God, pray in me what I cannot find words for. Amen.",
  },
  {
    title: "He set his face",
    reference: "Luke 9:51",
    bookId: "luke",
    chapter: 9,
    verse: 51,
    verseText:
      bible("Luke 9:51 WEB"),
    body: "Jesus walked toward His own death with a set face. He was not eager, but He did not turn back. Today there is a road you must walk toward rather than away from. It may be a hard conversation, an unfinished forgiveness, or a duty. Set your face toward it. The cross was a heavier road than yours, and He walked it for you.",
    prayer: "Lord, give me a face set toward what I must do today. Steady me. Amen.",
  },
  {
    title: "Underneath",
    reference: "Deuteronomy 33:27",
    bookId: "deuteronomy",
    chapter: 33,
    verse: 27,
    verseText:
      bible("Deuteronomy 33:27 WEB | The eternal … everlasting arms"),
    body: "You may be standing on a job, a marriage, a hard-won routine, or a hope today, but underneath all of it are arms that do not tire. If the ground gives way, the arms will not, so lean back into them on purpose.",
    prayer: "Eternal God, You are underneath me. I lean back. Hold me. Amen.",
  },
  {
    title: "Quiet in the storm",
    reference: "Mark 4:39",
    bookId: "mark",
    chapter: 4,
    verse: 39,
    verseText:
      bible("Mark 4:39 WEB"),
    body: "Jesus did not yell over the storm. He spoke two words, and the wind that should have terrified Him obeyed Him. The same voice still speaks, and He has not lost authority over what frightens you. Ask Him to say it over your weather.",
    prayer: "Jesus, speak peace over what is loud in my life. Bring great calm. Amen.",
  },
  {
    title: "Love your enemies",
    reference: "Luke 6:27",
    bookId: "luke",
    chapter: 6,
    verse: 27,
    verseText:
      bible("Luke 6:27 WEB"),
    body: "There is no longer a category of human you are allowed to write off, because Jesus closes the door on hate as a Christian option. Love your enemy. That does not necessarily mean feeling warm about them, but it does mean praying for them by name, doing them concrete good, and refusing to wish their ruin. This is the family resemblance of God.",
    prayer: "Father, You loved me when I was Your enemy. Teach me to love mine. Amen.",
  },
  {
    title: "Not by might",
    reference: "Zechariah 4:6",
    bookId: "zechariah",
    chapter: 4,
    verse: 6,
    verseText:
      bible("Zechariah 4:6 WEB"),
    body: "You may be trying to build a marriage, a witness, a business, or a fragile faith today. Whatever it is, God is not waiting for you to be impressive but for you to depend on Him. It will be built not by might or by power but by His Spirit. Ask Him today for less of you and more of Him.",
    prayer: "Spirit of God, do in me what I cannot do in my own strength. Amen.",
  },
  {
    title: "Sheep among wolves",
    reference: "Matthew 10:16",
    bookId: "matthew",
    chapter: 10,
    verse: 16,
    verseText:
      bible("Matthew 10:16 WEB"),
    body: "Jesus does not hide what discipleship costs: He sends sheep among wolves. But He also tells you who to be in that wilderness, wise but harmless and shrewd but pure. The world will misread you either way, but He has read you correctly, so walk in.",
    prayer: "Shepherd, walk with me into rooms where I feel like a sheep. Make me wise and pure. Amen.",
  },
  {
    title: "His delight",
    reference: "Zephaniah 3:17",
    bookId: "zephaniah",
    chapter: 3,
    verse: 17,
    verseText:
      bible("Zephaniah 3:17 WEB"),
    body: "Read it slowly: He rejoices over you and sings over you. The God who hangs the stars hums over your sleeping head. If you have only known a quiet, distant God, you have not yet met the real One. He delights in you because you are His, not because you are impressive.",
    prayer: "Father, sing over me today. Let me hear it. Amen.",
  },
  {
    title: "The kindness of God",
    reference: "Romans 2:4",
    bookId: "romans",
    chapter: 2,
    verse: 4,
    verseText:
      bible("Romans 2:4 WEB"),
    body: "What turns you around is God's kindness, not His anger. The Father who keeps being good to you, even today, is not soft on sin but is wooing you out of it. Don't waste the kindness. Let it move you somewhere.",
    prayer: "Father, Your kindness is too much. Lead me, today, into the change it asks of me. Amen.",
  },
  {
    title: "Forever",
    reference: "Psalm 23:6",
    bookId: "psalms",
    chapter: 23,
    verse: 6,
    verseText:
      bible("Psalm 23:6 WEB"),
    body: "Notice what follows you: goodness and loving kindness. They are not out in front, demanding to be earned, but behind you, picking up what you drop. And the ending is not in doubt. It is forever, in His house, so whatever today is like, your address is already set.",
    prayer: "Father, goodness and mercy are behind me, and Your house is ahead. Walk me home. Amen.",
  },
];

/**
 * Returns a stable devotional based on the day-of-year, so the same day
 * shows the same entry to everyone in every timezone — without needing
 * to ship 366 entries.
 */
export function todaysDevotional(date = new Date()): DevotionalEntry {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const diff = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - start;
  const day = Math.floor(diff / 86400000); // 1..366
  return devotional[(day - 1) % devotional.length];
}
