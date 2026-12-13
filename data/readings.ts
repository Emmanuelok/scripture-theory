import { canon } from "@/data/bible/canon";
import bibleYearData from "@/data/bible-year.json";

export type ReadingDay = {
  day: number;
  reference: string;
  title: string;
  /** Hand-written plans carry a line to sit with; generated ones do not. */
  meditation?: string;
  /** About how long the day's reading takes, where it is known. */
  minutes?: number;
};

export type ReadingPlan = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  totalDays: number;
  days: ReadingDay[];
};

const john30: ReadingDay[] = [
  { day: 1, reference: "John 1:1–18", title: "The Word became flesh", meditation: "Jesus is the eternal Word, now made flesh among us. Sit with v. 14: God moved into the neighborhood." },
  { day: 2, reference: "John 1:19–51", title: "Come and see", meditation: "Notice how Jesus calls. Instead of arguing people in, He invites them to come and see." },
  { day: 3, reference: "John 2", title: "Water into wine; cleansing the temple", meditation: "The first sign is joy at a wedding; the second act is fierce love for His Father's house." },
  { day: 4, reference: "John 3", title: "You must be born again", meditation: "The new birth is the gift of the Spirit. John 3:16 is set inside this conversation about being born from above." },
  { day: 5, reference: "John 4", title: "The woman at the well", meditation: "Jesus crosses gender, ethnic, and moral lines to give Living Water, and He still does." },
  { day: 6, reference: "John 5", title: "Healing on the Sabbath", meditation: "Jesus and the Father are at work giving life, even on the day of rest." },
  { day: 7, reference: "John 6:1–40", title: "The bread of life", meditation: "He feeds 5,000 and then declares: I am the Bread of Life. He sustains you day by day." },
  { day: 8, reference: "John 6:41–71", title: "Lord, to whom shall we go?", meditation: "Many turn back, but Peter's confession is honest worship: where else would we go?" },
  { day: 9, reference: "John 7", title: "Whoever is thirsty, come", meditation: "At the great feast Jesus stands up and shouts an invitation, and He is still shouting it." },
  { day: 10, reference: "John 8:1–30", title: "Neither do I condemn you", meditation: "Grace and truth meet in Jesus: He neither condemns nor leaves her in her sin." },
  { day: 11, reference: "John 8:31–59", title: "The truth will set you free", meditation: "Being His disciple means staying in His word, and freedom comes from knowing the truth." },
  { day: 12, reference: "John 9", title: "Once I was blind", meditation: "A whole man, body and soul, meets Jesus, sees, and worships." },
  { day: 13, reference: "John 10", title: "The Good Shepherd", meditation: "He knows His own, He lays down His life freely, and He gathers other sheep into one flock." },
  { day: 14, reference: "John 11", title: "I am the resurrection and the life", meditation: "Jesus weeps with Mary, then calls the dead out. Death does not have the last word." },
  { day: 15, reference: "John 12", title: "Unless a grain of wheat falls", meditation: "The cross is glory, and the way to fruit is through death: His death, and ours with Him." },
  { day: 16, reference: "John 13", title: "He loved them to the end", meditation: "He washes their feet and gives a new commandment: love as I have loved you." },
  { day: 17, reference: "John 14", title: "I am the way", meditation: "He is going to prepare a place for you. He is the only way to the Father, and He is sending the Spirit." },
  { day: 18, reference: "John 15", title: "Abide in me", meditation: "Apart from Him we can do nothing, but joined to Him we bear fruit. The whole Christian life rests on this." },
  { day: 19, reference: "John 16", title: "The Spirit will guide you", meditation: "He does not leave us alone. The Spirit will be with us, and in us, forever." },
  { day: 20, reference: "John 17", title: "His prayer for us", meditation: "Read His own prayer slowly. He prays for unity, and He prays for you (v. 20)." },
  { day: 21, reference: "John 18:1–27", title: "Arrest and denial", meditation: "He goes willingly while Peter denies Him, and even here Jesus is in command." },
  { day: 22, reference: "John 18:28–19:16", title: "Before Pilate", meditation: "The truth stands in chains before power, yet it is power that blinks and the truth that saves." },
  { day: 23, reference: "John 19:17–42", title: "It is finished", meditation: "The Lamb of God is lifted up, and the work of our salvation is complete." },
  { day: 24, reference: "John 20:1–18", title: "Mary, He has risen", meditation: "He calls her by name, and He calls you by name too. The grave is empty." },
  { day: 25, reference: "John 20:19–31", title: "Peace be with you", meditation: "Jesus meets doubt with His wounds and a welcome, and Thomas answers: My Lord and my God." },
  { day: 26, reference: "John 21:1–14", title: "Breakfast on the shore", meditation: "He cooks fish for His friends. The risen King is also a friend." },
  { day: 27, reference: "John 21:15–25", title: "Do you love me? Feed my sheep.", meditation: "Jesus restores Peter and gives him a commission: love shows itself in feeding His flock." },
  { day: 28, reference: "John 1 again", title: "Read it once more, in one sitting", meditation: "Now the whole introduction sounds different. Hear it again." },
  { day: 29, reference: "Pick your favorite chapter", title: "Return to where He met you", meditation: "Spend the time meditating, praying, and writing what He has said." },
  { day: 30, reference: "John 17 + 20", title: "His prayer and His rising", meditation: "End where the disciples did, at the prayer of Jesus and the empty tomb." },
];

const psalms30: ReadingDay[] = [
  { day: 1, reference: "Psalm 1", title: "Two ways", meditation: "Plant yourself by the stream of God's Word. Everything else grows from there." },
  { day: 2, reference: "Psalm 8", title: "What is man?", meditation: "Look at the sky, then look at Christ, and see how God has crowned humanity in Him." },
  { day: 3, reference: "Psalm 16", title: "You will not abandon me", meditation: "Peter reads this Psalm as Christ's own (Acts 2). It is now also yours, in Him." },
  { day: 4, reference: "Psalm 19", title: "The heavens and the Word", meditation: "Creation shouts and Scripture speaks, but both bear witness to the same God." },
  { day: 5, reference: "Psalm 22", title: "My God, my God", meditation: "Jesus prays this Psalm from the cross. Read it slowly with Him." },
  { day: 6, reference: "Psalm 23", title: "The Lord is my shepherd", meditation: "Walk through every line and notice that He is the one doing the verbs." },
  { day: 7, reference: "Psalm 27", title: "One thing have I asked", meditation: "Let the one thing become your one thing today." },
  { day: 8, reference: "Psalm 32", title: "Confession and joy", meditation: "Sin that is confessed is forgiven, but sin that stays hidden weighs you down. Tell Him." },
  { day: 9, reference: "Psalm 34", title: "Taste and see", meditation: "Eight verses in comes the upward look, and eighteen verses in comes the news that He is near the broken." },
  { day: 10, reference: "Psalm 42–43", title: "Why are you cast down?", meditation: "Pray honest sorrow back into honest hope." },
  { day: 11, reference: "Psalm 46", title: "God is our refuge", meditation: "Be still. He is exalted. The God of Jacob is our fortress." },
  { day: 12, reference: "Psalm 51", title: "Create in me a clean heart", meditation: "David's repentance becomes ours. Mercy is bigger than sin." },
  { day: 13, reference: "Psalm 63", title: "My soul thirsts", meditation: "Begin the day at the well of God Himself." },
  { day: 14, reference: "Psalm 67", title: "The nations", meditation: "Pray this Psalm over peoples and languages who have not yet heard." },
  { day: 15, reference: "Psalm 72", title: "Of the King", meditation: "Read it through Jesus. He is the King this Psalm asks God to send." },
  { day: 16, reference: "Psalm 84", title: "How lovely is your dwelling place", meditation: "This is a pilgrim's prayer, longing for a day in His courts, and any believer in any city can pray it." },
  { day: 17, reference: "Psalm 86", title: "Teach me your way", meditation: "Unite my heart to fear your name." },
  { day: 18, reference: "Psalm 90", title: "Our dwelling place", meditation: "Number your days. Ask Him to establish the work of your hands." },
  { day: 19, reference: "Psalm 91", title: "The shadow of the Almighty", meditation: "This is shelter in trouble rather than shelter from it, because He is with you." },
  { day: 20, reference: "Psalm 95", title: "Come, let us worship", meditation: "Today, if you hear his voice, do not harden your heart." },
  { day: 21, reference: "Psalm 100", title: "Make a joyful noise", meditation: "It is only five short verses, so read it aloud and mean it." },
  { day: 22, reference: "Psalm 103", title: "Bless the Lord", meditation: "Tell your soul what God has done, and count His benefits." },
  { day: 23, reference: "Psalm 110", title: "Of the King-Priest", meditation: "This is the Psalm Jesus quoted most. Read it as the throne room of your King." },
  { day: 24, reference: "Psalm 116", title: "I love the Lord", meditation: "Jesus likely sang this Psalm on the night He was betrayed." },
  { day: 25, reference: "Psalm 119:1–48", title: "Your word is a lamp", meditation: "Pick three verses today and pray them back to God." },
  { day: 26, reference: "Psalm 121", title: "I lift my eyes", meditation: "The Maker of heaven and earth keeps your going out and your coming in." },
  { day: 27, reference: "Psalm 130", title: "Out of the depths", meditation: "Wait for the Lord. With Him is steadfast love and plentiful redemption." },
  { day: 28, reference: "Psalm 139", title: "Searched and known", meditation: "Let Him search you. Let Him lead you in the way everlasting." },
  { day: 29, reference: "Psalm 145", title: "Great is the Lord", meditation: "This Psalm is an A-to-Z of His greatness and tender mercy." },
  { day: 30, reference: "Psalm 150", title: "Let everything that has breath", meditation: "End with praise. The whole Psalter ends here, and so should your month." },
];

const nt90: ReadingDay[] = [
  { day: 1, reference: "Matthew 1–2", title: "He is born", meditation: "Here is Jesus, son of David, son of Abraham: the King at last." },
  { day: 2, reference: "Matthew 3–4", title: "Baptized, tempted, sent", meditation: "The Father is pleased, the Spirit leads, and the Word defeats the enemy." },
  { day: 3, reference: "Matthew 5", title: "Blessed are…", meditation: "Here is a portrait of Jesus and of every disciple." },
  { day: 4, reference: "Matthew 6", title: "Your Father sees", meditation: "Pray, give and fast in secret, for an audience of One." },
  { day: 5, reference: "Matthew 7", title: "On the rock", meditation: "Hearing His words and doing them is the only foundation that lasts." },
  { day: 6, reference: "Matthew 8–9", title: "Authority on display", meditation: "He has authority over storm, sickness, demons, and sin itself." },
  { day: 7, reference: "Matthew 10", title: "Sent like sheep", meditation: "Mission is costly, but the Father who watches every sparrow is watching you." },
  { day: 8, reference: "Matthew 11–12", title: "Come to me", meditation: "Rest is found in the meek and lowly Jesus." },
  { day: 9, reference: "Matthew 13", title: "The Kingdom is like…", meditation: "The Kingdom is hidden, small and growing, and it is worth everything." },
  { day: 10, reference: "Matthew 14–15", title: "Bread for the hungry", meditation: "He sees the crowds, and He still does." },
  { day: 11, reference: "Matthew 16–17", title: "Who do you say I am?", meditation: "Peter confesses who Jesus is, and the Father confirms it on the mountain." },
  { day: 12, reference: "Matthew 18", title: "Become like a child", meditation: "Forgive 70 x 7, welcome the small and go after those who wander." },
  { day: 13, reference: "Matthew 19–20", title: "Last, first", meditation: "The Kingdom keeps inverting our hierarchies." },
  { day: 14, reference: "Matthew 21–22", title: "The King enters", meditation: "Authority confronts authority as the cross draws near." },
  { day: 15, reference: "Matthew 23–24", title: "Woes and watching", meditation: "Jesus condemns hypocrisy and commands us to keep watch." },
  { day: 16, reference: "Matthew 25", title: "Wait, work, welcome", meditation: "Today brings the ten virgins, the talents, and the sheep and the goats." },
  { day: 17, reference: "Matthew 26", title: "Gethsemane", meditation: "Not as I will, but as you will. He goes for you." },
  { day: 18, reference: "Matthew 27", title: "The cross", meditation: "Sit at the foot of it today, and don't try to do anything more." },
  { day: 19, reference: "Matthew 28", title: "He is risen, so go", meditation: "All authority is His. He sends you to make disciples, and He is with you always." },
  { day: 20, reference: "Mark 1–2", title: "Immediately", meditation: "Mark's Gospel moves fast as Jesus heals, forgives, and calls fishermen." },
  { day: 21, reference: "Mark 3–4", title: "Sown and growing", meditation: "The parables of the soil, the lamp and the mustard seed show the Kingdom at work." },
  { day: 22, reference: "Mark 5–6", title: "Stilling and sending", meditation: "Even the wind obeys Him, and even His friends are sent out." },
  { day: 23, reference: "Mark 7–8", title: "What defiles? Who is He?", meditation: "What defiles a person comes from the heart, and then Peter confesses: 'You are the Christ.'" },
  { day: 24, reference: "Mark 9–10", title: "Take up your cross", meditation: "Greatness in His Kingdom is humility." },
  { day: 25, reference: "Mark 11–12", title: "The temple, the question, the widow", meditation: "Everything comes down to loving God and loving your neighbor." },
  { day: 26, reference: "Mark 13–14", title: "Watch", meditation: "Jesus speaks of the end, shares the meal, prays in the garden and is arrested." },
  { day: 27, reference: "Mark 15–16", title: "Crucified, risen", meditation: "He has gone ahead of you to Galilee, so follow Him." },
  { day: 28, reference: "Luke 1–2", title: "The songs of Christmas", meditation: "In Mary's Magnificat and the songs of Zechariah and Simeon, Israel's hope finds its face." },
  { day: 29, reference: "Luke 3–4", title: "Spirit-anointed mission", meditation: "Good news to the poor, freedom to the captive." },
  { day: 30, reference: "Luke 5–6", title: "Called, sent, taught", meditation: "Love your enemies. Do good. Lend, expecting nothing." },
  { day: 31, reference: "Luke 7–8", title: "Faith and forgiveness", meditation: "She loved much because she was forgiven much." },
  { day: 32, reference: "Luke 9–10", title: "One thing is necessary", meditation: "Sit at His feet, then go and do likewise." },
  { day: 33, reference: "Luke 11–12", title: "Pray and do not fear", meditation: "Your Father knows you need. Seek the Kingdom." },
  { day: 34, reference: "Luke 13–14", title: "Strive to enter", meditation: "There is a banquet for the broken and a cost for the disciple." },
  { day: 35, reference: "Luke 15–16", title: "Lost and found", meditation: "Through the lost sheep, the lost coin and the lost son, we see a Father who is always running." },
  { day: 36, reference: "Luke 17–18", title: "Faith like a child", meditation: "Pray and do not lose heart." },
  { day: 37, reference: "Luke 19–20", title: "Today salvation has come", meditation: "Today brings Zacchaeus, the triumphal entry and the rejected Stone." },
  { day: 38, reference: "Luke 21–22", title: "Last supper", meditation: "Do this in remembrance of me." },
  { day: 39, reference: "Luke 23–24", title: "On the Emmaus road", meditation: "Hearts burning while He opens the Scriptures." },
  { day: 40, reference: "John 1–3", title: "The Word, the Lamb, the new birth", meditation: "Re-read these with new eyes." },
  { day: 41, reference: "John 4–6", title: "Water, sign, bread", meditation: "He is what we have been thirsty and hungry for." },
  { day: 42, reference: "John 7–9", title: "Light of the world", meditation: "Once I was blind; now I see." },
  { day: 43, reference: "John 10–12", title: "Good Shepherd, raised friend", meditation: "Lazarus, come out, and one day we will come out too." },
  { day: 44, reference: "John 13–15", title: "Love and abide", meditation: "Wash one another's feet, and stay joined to the Vine." },
  { day: 45, reference: "John 16–17", title: "Comforter and prayer", meditation: "He prayed for you (17:20)." },
  { day: 46, reference: "John 18–19", title: "The cross", meditation: "It is finished." },
  { day: 47, reference: "John 20–21", title: "He is risen: feed my sheep", meditation: "Begin again with Him on the shore." },
  { day: 48, reference: "Acts 1–2", title: "The Spirit poured out", meditation: "The Church is born." },
  { day: 49, reference: "Acts 3–4", title: "There is no other name", meditation: "Ordinary men who had been with Jesus bear bold witness." },
  { day: 50, reference: "Acts 5–6", title: "Holiness and service", meditation: "The Church grows in fear and in joy." },
  { day: 51, reference: "Acts 7–8", title: "Stephen and the road south", meditation: "Persecution scatters seed." },
  { day: 52, reference: "Acts 9–10", title: "Saul becomes Paul; Cornelius hears", meditation: "Jesus is for the world." },
  { day: 53, reference: "Acts 11–13", title: "Sent out", meditation: "The church in Antioch prays, and the first missionary journey begins." },
  { day: 54, reference: "Acts 14–16", title: "Through Asia Minor", meditation: "Read of Lystra, the Jerusalem council, Lydia and the jailer." },
  { day: 55, reference: "Acts 17–18", title: "Athens and Corinth", meditation: "Paul preaches the unknown God now made known in Jesus." },
  { day: 56, reference: "Acts 19–20", title: "Ephesus, and farewell", meditation: "I am going, bound in the Spirit." },
  { day: 57, reference: "Acts 21–23", title: "Bound for Rome", meditation: "The Lord stood by him and said: take courage." },
  { day: 58, reference: "Acts 24–26", title: "Before kings", meditation: "Almost — and altogether — Christian." },
  { day: 59, reference: "Acts 27–28", title: "To the ends of the earth", meditation: "He preached the Kingdom, openly and without hindrance." },
  { day: 60, reference: "Romans 1–3", title: "All have sinned", meditation: "The diagnosis comes before the remedy." },
  { day: 61, reference: "Romans 4–5", title: "Justified by faith", meditation: "Peace with God through our Lord Jesus Christ." },
  { day: 62, reference: "Romans 6–8", title: "More than conquerors", meditation: "There is no condemnation and no separation. Read chapter 8 slowly." },
  { day: 63, reference: "Romans 9–11", title: "All Israel will be saved", meditation: "How unsearchable His judgments." },
  { day: 64, reference: "Romans 12–13", title: "Living sacrifices", meditation: "Be transformed by the renewing of your mind." },
  { day: 65, reference: "Romans 14–16", title: "Welcome one another", meditation: "The God of peace will soon crush Satan under your feet." },
  { day: 66, reference: "1 Cor 1–4", title: "Christ crucified", meditation: "We preach Christ crucified — the power and wisdom of God." },
  { day: 67, reference: "1 Cor 5–9", title: "Run the race", meditation: "All things to all people that I might save some." },
  { day: 68, reference: "1 Cor 10–13", title: "Love", meditation: "If I have not love, I am nothing." },
  { day: 69, reference: "1 Cor 14–16", title: "He is risen", meditation: "In Christ all shall be made alive." },
  { day: 70, reference: "2 Corinthians 1–6", title: "Treasure in jars of clay", meditation: "We are comforted so that we can comfort others, and we are made new in Him." },
  { day: 71, reference: "2 Corinthians 7–13", title: "My grace is sufficient", meditation: "Power perfected in weakness." },
  { day: 72, reference: "Galatians", title: "Christ has set us free", meditation: "Live by the Spirit. Walk by the Spirit." },
  { day: 73, reference: "Ephesians 1–3", title: "In Christ", meditation: "Read with a pen. Underline every 'in Him.'" },
  { day: 74, reference: "Ephesians 4–6", title: "Walk worthy", meditation: "One Lord, one faith, one baptism." },
  { day: 75, reference: "Philippians", title: "To live is Christ", meditation: "Rejoice in the Lord always. Again I say: rejoice." },
  { day: 76, reference: "Colossians", title: "He is before all things", meditation: "Christ in you, the hope of glory." },
  { day: 77, reference: "1–2 Thessalonians", title: "Hope of His coming", meditation: "Encourage one another with these words." },
  { day: 78, reference: "1 Timothy", title: "Sound doctrine, godly life", meditation: "Fight the good fight of faith." },
  { day: 79, reference: "2 Timothy + Titus", title: "Preach the Word", meditation: "I have finished the race; I have kept the faith." },
  { day: 80, reference: "Philemon + Hebrews 1–4", title: "A better Word", meditation: "He is the radiance of the Father's glory." },
  { day: 81, reference: "Hebrews 5–8", title: "A better priest", meditation: "He ever lives to make intercession for you." },
  { day: 82, reference: "Hebrews 9–10", title: "A better sacrifice", meditation: "Let us draw near." },
  { day: 83, reference: "Hebrews 11–13", title: "A great cloud", meditation: "Looking to Jesus, the author and perfecter." },
  { day: 84, reference: "James", title: "Doers of the Word", meditation: "Religion that God accepts as pure: visit, care, keep oneself." },
  { day: 85, reference: "1 Peter", title: "Living hope", meditation: "Whom having not seen, you love." },
  { day: 86, reference: "2 Peter + Jude", title: "Contend for the faith", meditation: "Grow in the grace and knowledge of our Lord Jesus Christ." },
  { day: 87, reference: "1 John", title: "God is love", meditation: "Walk in the light. Love one another." },
  { day: 88, reference: "2–3 John + Revelation 1–3", title: "Letters to the Church", meditation: "Hold fast. He stands among the lampstands." },
  { day: 89, reference: "Revelation 4–11", title: "Worthy is the Lamb", meditation: "He alone is worthy. Worship with heaven today." },
  { day: 90, reference: "Revelation 12–22", title: "Behold, I am making all things new", meditation: "Come, Lord Jesus. Amen." },
];

// ─── New, shorter plans ─────────────────────────────────────────

const proverbs31: ReadingDay[] = Array.from({ length: 31 }, (_, i) => {
  const day = i + 1;
  return {
    day,
    reference: `Proverbs ${day}`,
    title: `Proverbs ${day}`,
    meditation:
      "Pick one verse today. Read it aloud, ask the Spirit how it touches your week, and obey it before nightfall.",
  };
});

const sermonOnMount7: ReadingDay[] = [
  { day: 1, reference: "Matthew 5:1–12", title: "The Beatitudes", meditation: "Sit with the eight blessings, and notice who Jesus calls blessed and who He doesn't." },
  { day: 2, reference: "Matthew 5:13–20", title: "Salt, light, and the Law", meditation: "He hasn't come to abolish the Law but to fulfill it. Christian righteousness goes deeper than the rule." },
  { day: 3, reference: "Matthew 5:21–48", title: "The deeper law", meditation: "On anger, lust, oaths, retaliation and enemies, Jesus moves the line from behavior to the heart." },
  { day: 4, reference: "Matthew 6:1–18", title: "Done in secret", meditation: "Give, pray and fast for an audience of One. Memorize the Lord's Prayer this week (vv. 9–13)." },
  { day: 5, reference: "Matthew 6:19–34", title: "Treasure, eye, master", meditation: "Don't be anxious. Seek first the Kingdom, because your Father knows what you need." },
  { day: 6, reference: "Matthew 7:1–12", title: "Judge, ask, the golden rule", meditation: "Begin by examining yourself. Ask, seek and knock, and treat others as you wish to be treated." },
  { day: 7, reference: "Matthew 7:13–29", title: "Two ways, two builders", meditation: "Take the narrow gate and build like the wise man: don't only hear His words, do them." },
];

const romans16: ReadingDay[] = Array.from({ length: 16 }, (_, i) => {
  const day = i + 1;
  const titles = [
    "I am not ashamed of the Gospel",
    "Judgment falls on all",
    "All have sinned and fall short",
    "Justified by faith, like Abraham",
    "Peace with God through our Lord",
    "Dead to sin, alive to God",
    "Wretched man that I am — yet Christ",
    "More than conquerors",
    "What shall we say about Israel?",
    "Confess with your mouth and believe",
    "Has God rejected His people?",
    "Be transformed by the renewing of your mind",
    "Submit to the governing authorities; love is the law",
    "Welcome one another as Christ welcomed you",
    "Strong and weak together",
    "Greet the saints",
  ];
  return {
    day,
    reference: `Romans ${day}`,
    title: titles[i],
    meditation:
      "Romans is the Gospel set out in full. Read this chapter slowly enough to feel the argument and obey the call.",
  };
});

const james5: ReadingDay[] = [
  { day: 1, reference: "James 1", title: "Trials, wisdom, doers of the Word", meditation: "Count it all joy, ask for wisdom, and be a doer, not just a hearer." },
  { day: 2, reference: "James 2", title: "Show no partiality; faith without works is dead", meditation: "Living faith bends toward the poor and shows itself in action." },
  { day: 3, reference: "James 3", title: "The tongue and two kinds of wisdom", meditation: "A small fire can burn a whole forest, but the wisdom from above is peaceable." },
  { day: 4, reference: "James 4", title: "Friendship with the world, or submission to God", meditation: "Draw near to God and He will draw near to you. Choose humility over bragging." },
  { day: 5, reference: "James 5", title: "Patience, prayer, the sick and the wandering", meditation: "The prayer of a righteous person has great power, so confess your sins, pray for one another and bring back those who wander." },
];

const firstJohn5: ReadingDay[] = [
  { day: 1, reference: "1 John 1", title: "Walking in the light", meditation: "If we confess our sins, He is faithful and righteous to forgive. Walk in the light He is in." },
  { day: 2, reference: "1 John 2", title: "Christ our advocate, and love for the brothers", meditation: "He is the propitiation for our sins, and not for ours only but for the whole world." },
  { day: 3, reference: "1 John 3", title: "Children of God", meditation: "See what kind of love the Father has given us, that we should be called children of God." },
  { day: 4, reference: "1 John 4", title: "Testing the spirits, and the God who is love", meditation: "Beloved, let us love one another, for love is from God." },
  { day: 5, reference: "1 John 5", title: "Faith that overcomes", meditation: "Everyone who is born of God overcomes the world. And this is the victory: our faith." },
];

/* ──────────────────────────────────────────────────────────────────
   The Bible in a Year — every chapter, Genesis to Revelation, in the
   order the books stand. The day boundaries come from
   scripts/build-bible-year.mjs, which balances each day by length.
────────────────────────────────────────────────────────────────── */

const SECTIONS: [lastBookOrder: number, label: string][] = [
  [5, "The Law"],
  [17, "History"],
  [22, "Poetry and Wisdom"],
  [27, "The Major Prophets"],
  [39, "The Minor Prophets"],
  [43, "The Gospels"],
  [44, "Acts"],
  [57, "Paul’s letters"],
  [65, "The General letters"],
  [66, "Revelation"],
];

function sectionOf(order: number): string {
  return SECTIONS.find(([last]) => order <= last)?.[1] ?? "";
}

function spanRef(bookId: string, from: number, to: number): string {
  const book = canon.find((b) => b.id === bookId);
  if (!book) throw new Error(`Unknown book in the Bible in a Year: ${bookId}`);
  const name = book.id === "psalms" && from === to ? "Psalm" : book.name;
  return from === to ? `${name} ${from}` : `${name} ${from}–${to}`;
}

const bibleYear: ReadingDay[] = (bibleYearData.days as [string, number, number][][]).map((spans, i) => {
  const sections = Array.from(
    new Set(spans.map(([id]) => sectionOf(canon.find((b) => b.id === id)?.order ?? 0))),
  );
  return {
    day: i + 1,
    reference: spans.map(([id, from, to]) => spanRef(id, from, to)).join("; "),
    title: sections.join(" · "),
    minutes: bibleYearData.minutes[i],
  };
});

export const readingPlans: ReadingPlan[] = [
  {
    id: "john",
    name: "John in 30 Days",
    tagline: "Meet Jesus through the eyes of His closest friend.",
    description:
      "If you have never read the Bible, or you want to meet Jesus again, start here. You'll read one short chapter or scene a day for 30 days.",
    totalDays: 30,
    days: john30,
  },
  {
    id: "sermon-on-mount",
    name: "Sermon on the Mount in 7 Days",
    tagline: "Jesus' best-known sermon, read slowly.",
    description:
      "Walk through Matthew 5–7 in a single week and hear Jesus describe, in His own words, the character of the King.",
    totalDays: 7,
    days: sermonOnMount7,
  },
  {
    id: "james",
    name: "James in 5 Days",
    tagline: "Faith that shows in how you live.",
    description:
      "Five short chapters from the brother of Jesus, on trials, wisdom, the tongue and prayer.",
    totalDays: 5,
    days: james5,
  },
  {
    id: "1john",
    name: "1 John in 5 Days",
    tagline: "Walk in the light of the God who is love.",
    description:
      "Five chapters of clear assurance for anyone who has ever wondered whether they are really in Christ.",
    totalDays: 5,
    days: firstJohn5,
  },
  {
    id: "psalms",
    name: "Psalms in 30 Days",
    tagline: "The prayer book Jesus prayed.",
    description:
      "30 Psalms hand-picked to teach you how to talk with God in joy, sorrow, repentance, longing, and praise.",
    totalDays: 30,
    days: psalms30,
  },
  {
    id: "proverbs",
    name: "Proverbs in 31 Days",
    tagline: "A chapter a day for the days of the month.",
    description:
      "Read one chapter of Proverbs each day for wisdom in ordinary life. Many Christians read the chapter that matches the date.",
    totalDays: 31,
    days: proverbs31,
  },
  {
    id: "romans",
    name: "Romans in 16 Days",
    tagline: "Paul's fullest account of the Gospel.",
    description:
      "These sixteen chapters have shaped Augustine, Luther, Wesley, and countless others. Read them for the argument and for your soul.",
    totalDays: 16,
    days: romans16,
  },
  {
    id: "nt90",
    name: "The New Testament in 90 Days",
    tagline: "The whole story of Jesus and His Church in 13 weeks.",
    description:
      "Read every book of the New Testament in order, from the birth of the King to the new creation, in 90 days.",
    totalDays: 90,
    days: nt90,
  },
  {
    id: "bible-year",
    name: "The Bible in a Year",
    tagline: "Genesis to Revelation, in 365 days.",
    description:
      "Read every chapter of Scripture in 365 days, in the order the books stand. Each day is balanced by length rather than chapter count, so it takes about ten minutes and never more than fifteen.",
    totalDays: 365,
    days: bibleYear,
  },
];
