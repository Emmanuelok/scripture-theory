import type { CourseWeek, Quiz } from "@/data/course";
import quotations from "@/data/quotes/data-storyOfGod.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

/* ──────────────────────────────────────────────────────────────────
   Course 2 · The Story of God
   The metanarrative of Scripture in twelve weeks.

   Prerequisite: Foundations of the Faith
   For the believer who has the doctrinal anchors and now wants to
   see the whole sweep — Creation, Fall, Israel, Christ, the
   Church, the New Creation — and to find where they themselves
   live in the story.
────────────────────────────────────────────────────────────────── */

export const STORY_TITLE = "The Story of God";
export const STORY_SUBTITLE = "Twelve weeks through Scripture's one big story.";

export const STORY_WEEKS: CourseWeek[] = [
  /* ── WEEK 1 ───────────────────────────────────────────────── */
  {
    week: 1,
    title: "In the Beginning",
    tagline: "God made it, and it was very good.",
    scripture: {
      ref: "Genesis 1:1, 26-27, 31",
      text:
        bible("Genesis 1:1-31 | In the … the earth || Then God said, “Let Us make man … Our likeness || male and … created them || And God looked … very good"),
    },
    memoryVerse: {
      ref: "Genesis 1:27",
      text:
        bible("Genesis 1:27"),
    },
    readingMinutes: 32,
    days: [
      { day: 1, label: "Read", title: "Day by day", passage: "Genesis 1:1–2:3",
        meditation: "Read the whole creation account slowly. Notice the rhythm: God speaks, light comes; God speaks, life comes; God blesses; God rests. The world was sung into being by a Word, the same Word who became flesh." },
      { day: 2, label: "Meditate", title: "Made in His image", passage: "Genesis 1:26-31",
        meditation: "Every human you see today carries the image of God, including the cashier, the rival, the unborn child, and the dementia patient. Let that change how you look at the next person you encounter." },
      { day: 3, label: "Pray", title: "The breath in your lungs", passage: "Genesis 2:4-25",
        meditation: "The Lord God knelt in the dirt and breathed into man's nostrils. Pray today, thanking the Father not for an abstract creation but for the breath in your own chest, which He gave and still sustains." },
      { day: 4, label: "Apply", title: "Subdue and steward", passage: "Psalm 8",
        meditation: "Image-bearing is a commission, not merely a status: we are made to fill the earth, to cultivate, to name, and to rule under God. What corner of the world has God given you to steward this week? Take it seriously." },
      { day: 5, label: "Journal", title: "Very good", passage: "Genesis 1:31",
        meditation: "Before sin, death, or brokenness entered the world, God called it 'very good.' Write today about one piece of creation (a face, a meal, a sunrise, a song) that still preaches 'very good' to you, even now." },
      { day: 6, label: "Review", title: "The first Sabbath", passage: "Genesis 2:1-3",
        meditation: "God rested, not because He was tired but because the work was finished and good. Sabbath was woven into creation before sin entered. Plan a stop this week, even if it is only three hours, to remember the Maker." },
      { day: 7, label: "Rest", title: "Sing it back", passage: "Psalm 104",
        meditation: "The psalmist sings the whole creation back to God in praise. Read it aloud if you can, and join the song. You are not the centre of the story; the Maker is, and there is freedom in that." },
    ],
    lesson: [
      "Scripture does not open with a moral lesson, a system of doctrine, or a manual for living. It opens with a Person, making a world: 'In the beginning, God…' Before there was a 'before,' there was Him. Before there was anything to love, He was love (1 John 4:8). The whole story we are about to walk has its origin not in chaos, randomness, or necessity, but in the free, glad will of a triune God who decided to share His glory by making a world.",
      "Genesis 1 is not a science textbook and was never meant to be one. It is the founding poem of the people of God, declaring against every other ancient creation myth that there is one God, that He alone made everything, that what He made is good, that humans are made in His image, and that the seventh day is holy. Read it not against modern physics but against the Babylonian Enuma Elish, where the world is made from the corpse of a slain god. Genesis says no: the world was not made through violence but given as a gift.",
      "And the climax of the gift is the image of God in humanity. Other ancient cultures restricted the divine image to the king. Genesis democratises it, so that every man and woman, every infant and elder, bears it. This single doctrine, lived out, has overturned slavery, infanticide, caste, and tyranny across centuries, and it still convicts every prejudice in our own hearts. There is no person you can write off, because God did not.",
      "We also meet, in Genesis 2, the second great gift: rest. God works six days and on the seventh He stops, not because He needs to (He needs nothing) but because the work is finished and the good is there to be enjoyed. Built into the original goodness of creation is a rhythm that human beings cannot violate without harm. The Sabbath is older than the Law and older than sin. It is creation's gift, and it is still waiting for you (Hebrews 4:9).",
      "Everything that follows in the story (the Fall, Israel, Christ, the Church, and the New Creation) is God's faithful work to restore what He pronounced 'very good' in the first place. The story does not end with a different world but with this world made new. That is why Genesis matters, not because we have to defend it against modern critics but because it sets the direction for the rest of the story. The God who began will finish, and 'very good' is where He is heading.",
    ],
    witnesses: [
      { who: "Athanasius", when: "AD 367",
        quote: "God made all things out of nothing through His own Word, our Lord Jesus Christ. And of all things upon earth He was especially merciful toward the human race.",
        source: "On the Incarnation", sourceUrl: "https://www.ccel.org/ccel/athanasius/incarnation.html" },
      { who: "Augustine", when: "AD 401",
        quote: "Thou hast made us for Thyself, and our heart is restless until it finds its rest in Thee.",
        source: "Confessions, Book I", sourceUrl: "https://www.ccel.org/ccel/augustine/confess.html" },
    ],
    crosswalk: [
      { catechism: "Heidelberg", refs: "Lord's Day 9 (Q26) — God the Creator" },
      { catechism: "Westminster Shorter", refs: "Q9-10 — the work of creation; image of God" },
    ],
    reflection: [
      "What does it change for you to know the world is a gift, not an accident?",
      "Who is one person you have written off, and how does Genesis 1:27 confront you about them?",
      "What does it look like, this week, to honor the Sabbath that creation itself was built around?",
      "Where in your life are you still trying to 'create' your own meaning instead of receiving it from the Maker?",
    ],
    discussion: [
      "Read Genesis 1 aloud as a group. What strikes you that you hadn't noticed before?",
      "How does the image of God in every person change the way we think about poverty, abortion, war, immigration?",
      "Share one piece of creation that still preaches 'very good' to you despite the brokenness of the world.",
      "What would change in your week if you took the Sabbath as seriously as God did?",
    ],
    practice: "Take one full day (or one extended evening) this week to stop working and scrolling and to notice the world God made. Walk somewhere outside, eat a meal slowly, and look someone in the face. Doing this rehearses the truth that you are not the centre.",
    journalPrompt: "Write about one moment from this week when creation itself preached the goodness of God to you. Then thank Him by name for it.",
    quiz: [
      { q: "Genesis opens not with science or moral teaching but with what?", options: ["A long genealogy", "God creating", "A warning about sin", "Israel's history"], correctIndex: 1, why: `'${bible("Genesis 1:1 | In the beginning God created")}…' The first word about us is a word about Him.` },
      { q: "Who, according to Genesis 1:27, bears the image of God?", options: ["Only kings and priests", "Only Israelites", "Every man and every woman", "Only those who believe"], correctIndex: 2, why: "Genesis democratizes the divine image to all of humanity, male and female." },
      { q: "What was God's verdict on what He had made?", options: ["Imperfect but acceptable", "Very good", "Neutral", "Already needing repair"], correctIndex: 1, why: `Genesis 1:31: '${bible("Genesis 1:31 | God looked … very good")}'` },
      { q: "When was the Sabbath first instituted?", options: ["At Mount Sinai with the Law", "After the Exodus", "Built into creation itself, on the seventh day", "Established by Jesus"], correctIndex: 2, why: "Genesis 2:1-3 shows that the Sabbath is older than the Law and older than sin. It is creation's gift." },
      { q: "What does the image of God in humanity NOT mean?", options: ["Every person has inherent dignity", "Only some people reflect God", "Humans were made to rule under God", "Image-bearing carries commission, not just status"], correctIndex: 1, why: "The radical claim of Genesis is that all humans bear the image." },
      { q: "What was the dominant ancient view of the world that Genesis 1 challenged?", options: ["That the world was made by one good God", "That the world was made through violence between gods", "That the world had no beginning", "That humans were minor characters"], correctIndex: 1, why: "Ancient creation myths often involved cosmic violence; Genesis declares creation is gift, not battle-spoil." },
      { q: "According to the lesson, the doctrine of the image of God has historically overturned what?", options: ["Slavery, infanticide, caste, and tyranny", "Only slavery", "Only racism", "Nothing, since it's purely theoretical"], correctIndex: 0, why: "Lived out, this single doctrine has confronted every form of human contempt." },
      { q: "Where does the story of Scripture finally end?", options: ["With everyone in heaven", "With this world made new", "With a completely different world", "Unclear in Scripture"], correctIndex: 1, why: "Revelation 21-22 promises a new heaven and a new earth, with creation restored rather than abandoned." },
    ],
  },

  /* ── WEEK 2 ───────────────────────────────────────────────── */
  {
    week: 2,
    title: "The Fracture",
    tagline: "How the very good became groaning.",
    scripture: {
      ref: "Genesis 3:6-9",
      text:
        bible("Genesis 3:6-9 | When the … ate it || Then the … are you"),
    },
    memoryVerse: {
      ref: "Romans 5:12",
      text:
        bible("Romans 5:12"),
    },
    readingMinutes: 30,
    days: [
      { day: 1, label: "Read", title: "The first lie", passage: "Genesis 3:1-7",
        meditation: "Notice the serpent's strategy: first he asks whether God really said it, then he flatly contradicts God. Every temptation in your life will run the same script, so learn to recognize it." },
      { day: 2, label: "Meditate", title: "Where are you?", passage: "Genesis 3:8-13",
        meditation: "The first question after sin is not an accusation but a search: 'Where are you?' God is still seeking, and He has not stopped." },
      { day: 3, label: "Pray", title: "The first promise", passage: "Genesis 3:14-15",
        meditation: "Before God even pronounces the curse on the woman, He promises a Seed who will crush the serpent's head. The gospel is older than the curse. Pray thanking the Father that He had a Saviour in mind before sin had finished its first day." },
      { day: 4, label: "Apply", title: "Cain and Abel", passage: "Genesis 4:1-16",
        meditation: "Sin spreads fast: in one generation we go from disobedience to murder. What 'small' compromise have you tolerated that needs to be confronted before it becomes something worse?" },
      { day: 5, label: "Journal", title: "The flood", passage: "Genesis 6:5-8",
        meditation: `'${bible("Genesis 6:5 | ^every inclination … the time")}' This is what unchecked sin produces, and yet Noah found grace. Write today about where you need grace rather than improvement.` },
      { day: 6, label: "Review", title: "Babel", passage: "Genesis 11:1-9",
        meditation: "Humanity unites to make a name for itself, apart from God. Read it as a mirror of every empire and every ego. Where are you building your own tower this week?" },
      { day: 7, label: "Rest", title: "Creation groans", passage: "Romans 8:18-23",
        meditation: "Paul says the whole creation groans as it waits for redemption, and that groaning is real. Sit today with the weight of a broken world, and rest in the certainty that brokenness will not be the final word." },
    ],
    lesson: [
      "We move from very good to very wrong in one chapter. Adam and Eve, made in God's image, are placed in a garden of trust with one boundary: they may eat from any tree except one. That one tree is not arbitrary; it represents the place where the creature decides whether to trust the Creator. The serpent suggests a lie that is still being whispered today: God is holding out on you, so be your own god and decide for yourself what is good and evil. They listen and they eat, and the world breaks.",
      "What breaks is not just a rule; the whole fabric tears. Adam hides from God, and the relationship is broken. He blames Eve, and human community is broken. She blames the serpent, and humanity blames its environment. Childbirth becomes painful, work becomes thorned, and death enters a world made for life. Genesis 3 is not the story of one couple's mistake but the diagnosis of every human heart since. We all listen to the serpent, decide we know better, and hide.",
      "But notice three things, even here. First, God comes looking. 'Where are you?' is not an accusation but the search that begins the long story of redemption. Second, in the very middle of the curse, God makes the first promise of the gospel: a Seed from the woman will crush the serpent's head (3:15). The Church Fathers called this the protoevangelium, the first gospel. The cure is announced before the curse is even finished. Third, God clothes them in skins, which means an animal dies to cover their shame. The first sacrifice in Scripture is God's, not man's.",
      "Genesis 4–11 then traces sin's terrible momentum. Cain murders Abel. Lamech boasts of vengeance seventy-sevenfold. The earth fills with violence and the flood comes, and even Noah, the new beginning, ends in drunken shame. At Babel, humanity unites to make a name for itself apart from God, and the unity is shattered. The fracture goes everywhere, dividing people from God, from one another, from creation, and from themselves.",
      "This is why the gospel will need to be cosmic. Sin is not a small spiritual problem confined to private morality; it poisons everything, and anything less than a total redemption will be too small. Hold the full weight of Genesis 3 without looking away, and you will see why what God does next is staggering.",
    ],
    witnesses: [
      { who: "Augustine", when: "AD 401",
        quote: "Our sin is not so much that we do wrong, as that we love wrongly. We have loved the gift more than the Giver.",
        source: "Confessions", sourceUrl: "https://www.ccel.org/ccel/augustine/confess.html" },
      { who: "G.K. Chesterton", when: "AD 1908",
        quote: "Original sin is the only part of Christian theology which can really be proved.",
        source: "Orthodoxy" },
    ],
    crosswalk: [
      { catechism: "Heidelberg", refs: "Lord's Day 3-4 (Q6-11) — the misery of man" },
      { catechism: "Westminster Shorter", refs: "Q13-19 — the fall, sin, and its effects" },
    ],
    reflection: [
      `Where in your life do you most often hear the serpent's whisper, '${bible("Genesis 3:1 | Did God really say")}…'`,
      "When God asks 'where are you?' what is your honest answer today?",
      "What do you tend to blame for the brokenness in you: other people, your environment, or your past?",
      "How does the cosmic scope of the Fall change how you think about redemption?",
    ],
    discussion: [
      "Read Genesis 3:1-7 aloud. Trace the serpent's three-step strategy. Where do you see it operating in our culture?",
      "Why does God's first word after sin enter the world come as a question rather than a verdict?",
      "Discuss Romans 8:18-23. Where do you see creation groaning around you?",
      "Talk about Genesis 3:15. What does it mean that the gospel is older than the curse?",
    ],
    practice: "This week, when you feel the pull to hide from God, from a person you've wronged, or from a hard truth, say out loud that you are hiding and walk back toward the light. That might mean one honest conversation, one act of repentance, or one confession to a trusted believer.",
    journalPrompt: "Where are you hiding right now? Write God's question 'Where are you?' back to yourself and answer it honestly. Then receive His promise from Genesis 3:15: the Seed who has already crushed the serpent.",
    quiz: [
      { q: "What was the serpent's first tactic in Genesis 3?", options: ["A direct attack", "Questioning what God really said", "Force", "Bribery"], correctIndex: 1, why: `'${bible("Genesis 3:1 | Did God really say")}' (Gen 3:1). The first lie casts doubt on God's word.` },
      { q: "What is the first question God asks after the Fall?", options: ["What have you done?", "Why did you sin?", "Where are you?", "Are you sorry?"], correctIndex: 2, why: `'${bible("Genesis 3:9 | Where are you")}' (Gen 3:9). God comes seeking, and He still does.` },
      { q: "What does Genesis 3:15 (the protoevangelium) promise?", options: ["A new garden", "A Seed who will crush the serpent's head", "An end to suffering immediately", "A new commandment"], correctIndex: 1, why: "This is the first gospel: a Seed from the woman, Christ, who will defeat the enemy." },
      { q: "What is the first sacrifice in Scripture?", options: ["Abel's offering", "Cain's offering", "God clothing Adam and Eve in animal skins", "Noah's burnt offering"], correctIndex: 2, why: "Gen 3:21 — God Himself provides the covering. Atonement begins with God, not man." },
      { q: "According to the lesson, what does sin damage?", options: ["Only the relationship with God", "Relationships between people", "The relationship with creation and the self", "All of the above"], correctIndex: 3, why: "The Fall breaks every fundamental relationship, both vertical and horizontal." },
      { q: "What does Romans 8 say about the whole creation?", options: ["It is unaffected by sin", "It groans, waiting for redemption", "It will be destroyed", "It has already been redeemed"], correctIndex: 1, why: "Creation itself shares in the brokenness, and it will share in the future redemption." },
      { q: "What does Babel (Gen 11) reveal about human nature after the Fall?", options: ["Humans have a desire to make a name apart from God", "Humans build great things together", "Languages are confusing", "Cities are evil"], correctIndex: 0, why: "Babel is the impulse to be like God by self-construction, the original sin played out in society." },
      { q: "Why does the gospel need to be cosmic?", options: ["To be more impressive", "Because sin has poisoned everything", "Because there are many planets", "Because the Old Testament is long"], correctIndex: 1, why: "Sin's reach is total, so anything less than a total redemption would be too small." },
    ],
  },

  /* ── WEEK 3 ───────────────────────────────────────────────── */
  {
    week: 3,
    title: "A People Called",
    tagline: "God starts again with one family, for the sake of all.",
    scripture: {
      ref: "Genesis 12:1-3",
      text:
        bible("Genesis 12:1-3"),
    },
    memoryVerse: {
      ref: "Genesis 12:3",
      text:
        bible("Genesis 12:3 | ^all the … through you"),
    },
    readingMinutes: 30,
    days: [
      { day: 1, label: "Read", title: "Go", passage: "Genesis 12:1-9",
        meditation: "Abram leaves Ur with no map and no contract, only a Voice and a promise. Faith is rarely well-lit at the start. Where is God asking you to go without seeing?" },
      { day: 2, label: "Meditate", title: "He believed", passage: "Genesis 15:1-6",
        meditation: "Abram counts stars and trusts a promise that is biologically impossible. God credits this trust as righteousness. Paul will quote this verse for the rest of his life (Rom 4:3). Faith, not pedigree, is the door." },
      { day: 3, label: "Pray", title: "The covenant in blood", passage: "Genesis 15:7-21",
        meditation: "God Himself passes between the cut pieces. He alone walks the path of cursing if the covenant is broken, which foreshadows the cross. Pray, marveling that the Father took on Himself what we deserve." },
      { day: 4, label: "Apply", title: "Hagar and the God who sees", passage: "Genesis 16:6-13",
        meditation: "Hagar is a slave woman and an outsider, caught in the middle of a family's failure, and God sees her, as He always does. Today, look at someone the world overlooks, because He is already looking at them." },
      { day: 5, label: "Journal", title: "The hardest test", passage: "Genesis 22:1-19",
        meditation: "God asks Abraham to lay Isaac on the altar, though Isaac is the promise and to kill him is to kill the future. Abraham obeys, and God provides the ram as a substitute. What 'Isaac' is God asking you to lay down today, trusting He will provide?" },
      { day: 6, label: "Review", title: "Jacob wrestles", passage: "Genesis 32:22-32",
        meditation: "The deceiver wrestles with God until dawn and walks away limping, with a new name. Sometimes God breaks us so He can rename us. Where is He wrestling with you?" },
      { day: 7, label: "Rest", title: "What you meant for evil", passage: "Genesis 50:15-21",
        meditation: `Joseph's brothers fear his revenge. Instead he weeps and tells them, '${bible("Genesis 50:20 | ^what you … for good")}.' Sit with that today: the God of the story is bigger than the people who have harmed you.` },
    ],
    lesson: [
      `After Babel, God could have scrapped the project. Instead, He starts again, though not with a perfect race or a chosen city. He starts with one old man from a pagan family in a Mesopotamian backwater, and He gives him a promise that is much bigger than Abram realizes: '${bible("Genesis 12:3 | all the … through you")}' The call of Abram in Genesis 12 is the hinge of the Old Testament. God's plan for the whole world will now run through one family, for the sake of every family.`,
      "Abram leaves what he knows, and the pattern of faith in Scripture starts here: God speaks, the believer goes, and the future is held in the speaker's hands rather than the goer's. Abram will get this wrong many times (he lies about Sarai, sleeps with Hagar in unbelief, and doubts the promise), but God does not revoke it. Faith is not a flawless walk but a continuing relationship with the One who keeps His word even when ours falters.",
      "Three covenant moments shape Abraham's story. First comes the promise of land, descendants, and blessing (Gen 12). Second is the cutting of the covenant (Gen 15), when God Himself passes between the pieces, taking the curse on Himself if the covenant breaks. Third is the test (Gen 22), when Abraham raises the knife over Isaac and God provides a ram. Each of these foreshadows the cross, and the covenant God makes here is one He will keep at infinite cost to Himself.",
      `The story then follows Isaac, Jacob (renamed Israel), and Joseph. The chosen line is anything but tidy: Jacob is a deceiver, and his sons are jealous and cruel. They sell Joseph into slavery, and Joseph ends up saving them through famine. The line that will bless the world nearly destroyed itself, and God works through it anyway. '${bible("Genesis 50:20 | ^what you … many people ~")}' (Gen 50:20). The redemptive logic of the cross is already at work in Genesis 50.`,
      "By the end of Genesis, the family of seventy is in Egypt, fed and safe. But the promise of land still lies in the future, and the world has not yet been blessed. The reader knows that God is not done and the Story is still moving.",
    ],
    witnesses: [
      { who: "Paul", when: "AD 57",
        quote: bible("Galatians 3:6-7 | Abraham believed … of Abraham"),
        source: "Galatians 3:6-7" },
      { who: "Charles Spurgeon", when: "AD 1875",
        quote: "Abraham's faith was, in some respects, very similar to ours. He believed what God said, and he believed it to be true.",
        source: "Lectures to My Students", sourceUrl: "https://www.ccel.org/ccel/spurgeon/lectures.html" },
    ],
    crosswalk: [
      { catechism: "Westminster Shorter", refs: "Q20 — God's covenant of grace" },
    ],
    reflection: [
      "Where in your life are you being asked to 'go' without seeing the destination clearly?",
      "Have you experienced Abraham's mix of real faith and real lapses? What does that tell you about God's faithfulness?",
      "What 'Isaac' might God be asking you to lay down today, trusting Him to provide?",
      "Joseph's family is the line through which the Messiah comes, and they are a mess. What does that tell you about how God uses imperfect families and communities?",
    ],
    discussion: [
      "Read Genesis 12:1-3 aloud. What is striking about who God chooses and what He promises?",
      "Discuss the covenant ceremony in Gen 15. Why does God alone pass through the pieces?",
      "Talk about the testing of Abraham in Gen 22. What is being tested, and what is being revealed?",
      `How do Joseph's words to his brothers, '${bible("Genesis 50:20 | what you … for good")},' apply to a hardship in your group's life right now?`,
    ],
    practice: "Identify one 'Isaac' in your life: something good, given by God, that you may be holding too tightly. Name it before the Lord, open your hand, and tell Him He has the right to take it or to give it back.",
    journalPrompt: `Write Genesis 12:3 in your own words: '${bible("Genesis 12:3 | ^all the … through you")}' Who is one specific person or family the Lord might be calling you to be a blessing to this week, and how?`,
    quiz: [
      { q: "Why did God call Abram out of Ur?", options: ["To start a new religion", "To bless all the families of the earth through him", "Because he was the most righteous", "Because Ur was destroyed"], correctIndex: 1, why: "Gen 12:3 — the call has a global purpose from day one." },
      { q: "What did Abram's faith look like, according to Genesis 15:6?", options: ["Perfect obedience", "Strong feelings", "Believing what God said", "Religious works"], correctIndex: 2, why: `'${bible("Genesis 15:6")}'` },
      { q: "In the covenant ceremony of Gen 15, who passed between the pieces?", options: ["Abram alone", "God alone", "Both Abram and God", "Neither"], correctIndex: 1, why: "God alone walked the path of curse-bearing, foreshadowing the cross." },
      { q: "What did God provide on Mount Moriah?", options: ["A new son", "A ram as a substitute", "Wisdom for Abraham", "More land"], correctIndex: 1, why: "Gen 22:13 — God provides a substitute, prefiguring the Lamb of God." },
      { q: "What does Joseph say to his brothers about their evil against him?", options: ["He cannot forgive them", "God meant it for good", "He will repay them", "It was their fault entirely"], correctIndex: 1, why: "Gen 50:20 shows the redemptive logic that runs through the whole Bible." },
      { q: "What does the calling of Abram reveal about how God works in the world?", options: ["He waits for perfect people", "He works through nations of impressive size", "He works through unlikely individuals and families for global purposes", "He only blesses the religious"], correctIndex: 2, why: "One old pagan from Mesopotamia becomes the channel of blessing for all nations." },
      { q: "According to Paul (Gal 3), who are the true children of Abraham?", options: ["Those born Jewish", "Those who keep the Law", "Those who believe", "Those who circumcise"], correctIndex: 2, why: "Faith is the family resemblance, not biology." },
      { q: "Where does Genesis end?", options: ["With Israel in the Promised Land", "With Joseph in Egypt, the family fed and safe", "With Abraham's death", "With the Exodus"], correctIndex: 1, why: "Genesis closes with the family in Egypt and the promise still in the future. The Story is not done yet." },
    ],
  },

  /* ── WEEK 4 ───────────────────────────────────────────────── */
  {
    week: 4,
    title: "Out of Egypt",
    tagline: "God hears, remembers, and delivers.",
    scripture: {
      ref: "Exodus 3:7-8",
      text:
        bible("Exodus 3:7-8 | The LORD … spacious land"),
    },
    memoryVerse: {
      ref: "Exodus 6:7",
      text:
        bible("Exodus 6:7 | I will … your God"),
    },
    readingMinutes: 30,
    days: [
      { day: 1, label: "Read", title: "The cry rose up", passage: "Exodus 2:23-25",
        meditation: "After four hundred years of silence, God hears, remembers, sees, and knows. Salvation begins when God hears, and if you are crying out, He hears you." },
      { day: 2, label: "Meditate", title: "I AM has sent me", passage: "Exodus 3:1-15",
        meditation: "The burning bush is not consumed. The God who calls Moses gives His own name: I AM. He exists eternally and is the ground of every other being. Pray today in the presence of the I AM." },
      { day: 3, label: "Pray", title: "The Passover Lamb", passage: "Exodus 12:1-13, 21-28",
        meditation: "A lamb is killed; blood is painted on the doorframes; the angel of death passes over. Read this knowing whose blood it pre-figures. Pray thanking Christ, our Passover Lamb (1 Cor 5:7)." },
      { day: 4, label: "Apply", title: "Through the sea", passage: "Exodus 14:13-31",
        meditation: "Israel is hemmed in with no way out, and then the sea opens. Where are you hemmed in today? The God who split the Red Sea has not changed. Stand firm and see the salvation of the Lord." },
      { day: 5, label: "Journal", title: "Ten words", passage: "Exodus 20:1-17",
        meditation: "Read the Ten Commandments slowly. They are not a ladder to climb to God but the shape of a freed people's life. Which one cuts closest to you this week?" },
      { day: 6, label: "Review", title: "The tabernacle", passage: "Exodus 25:1-9; 40:34-38",
        meditation: "God commands a tent so He can dwell among His people, and the glory cloud fills it. He has come down because He wants to be near, and the same heart drives the Incarnation." },
      { day: 7, label: "Rest", title: "Choose life", passage: "Deuteronomy 30:11-20",
        meditation: "In his last sermon, Moses tells the people to choose life. The Word is near you, in your mouth and in your heart. Today, choose Him." },
    ],
    lesson: [
      "Four hundred years pass between Genesis 50 and Exodus 1. The family of seventy has become a nation of millions, but they are slaves under a new pharaoh who fears them. Their cry rises up, and God hears. This is the first thing to know about the God of Israel: He hears the cry of the oppressed, and He acts. Salvation is not earned by Israel's worthiness; it is given by the God who keeps covenant.",
      `God reveals Himself to Moses at the burning bush with a name no human had ever heard: YHWH, I AM. He is the God who simply is, eternal and self-existent, the source of all being. And He has come down. The God who is everywhere has condescended to dwell with one stumbling people, to give them a Law, to make them His own. From this point on, the great refrain of the Old Testament rings: '${bible("Exodus 6:7 | I will take … your God ~")}' (Ex 6:7). The covenant relationship is the centre of the story.`,
      "The Exodus itself becomes the paradigm of salvation throughout the rest of Scripture. The Passover lamb dies so the firstborn lives. The Red Sea opens and the people walk through on dry ground, which Paul will call a baptism (1 Cor 10:1-2). They eat bread from heaven and drink water from the rock. Every element foreshadows Christ, and the whole Old Testament is reading us forward to a greater Exodus.",
      `At Sinai, God gives the Law. It is essential to see what the Law is and is not. It is not a ladder by which a sinful people climbs to a holy God; it is the shape of life for a people God has already saved. The opening of the Ten Commandments says it clearly: '${bible("Exodus 20:2 | I am … of Egypt")}' (Ex 20:2). The deliverance comes first; the obedience flows from it. This is grace, in Old Testament form.`,
      `Then comes the tabernacle, a portable tent where God will dwell. The detailed instructions are not interior decoration; they reveal the heart of a God who wants to be near. He commands a sanctuary so He can live in the middle of His people's camp, and when the work is finished, the glory cloud descends and fills the tent. The story is heading toward a day when that glory will dwell not in a tent but in a body: '${bible("John 1:14 | The Word became … among us ~")}' (John 1:14; the Greek says 'tabernacled').`,
    ],
    witnesses: [
      { who: "Origen", when: "AD 248",
        quote: "All these things which happened to them were a figure: but they were written for our admonition, on whom the ends of the ages are come.",
        source: "On First Principles" },
      { who: "Martin Luther", when: "AD 1523",
        quote: "Here you will find the swaddling clothes and the mangers in which Christ lies, and to which the angel points the shepherds.",
        source: "Preface to the Old Testament" },
    ],
    crosswalk: [
      { catechism: "Heidelberg", refs: "Lord's Day 34-44 — the Law" },
      { catechism: "Westminster Shorter", refs: "Q39-44 — the moral law" },
    ],
    reflection: [
      "Where are you 'in Egypt' right now, enslaved to something you cannot break out of on your own?",
      "What does it change to know that the Law was given after the deliverance, not before?",
      "How does the Passover lamb deepen your understanding of Christ's death for you?",
      "God commanded a tabernacle so He could dwell among His people. Where is He dwelling in your life right now?",
    ],
    discussion: [
      "Read Exodus 3:1-15 aloud. What does God's name 'I AM' tell you about Him?",
      "Walk through the parallels between the Passover lamb and Christ. What is most striking?",
      "Discuss the Law as a response to grace rather than a means to earn it. How does this change how we read the Old Testament?",
      "What might it look like for our group to be a 'tabernacle' in our city, a place where God visibly dwells?",
    ],
    practice: "Read all Ten Commandments aloud at the start of one day this week. Rather than analyzing them, receive them as the shape of a freed people's life, and pray a brief thanks after each one.",
    journalPrompt: "Write your own 'Exodus story': the place(s) God has brought you out of, the way He led, the wilderness you may still be in, and the land He has promised. Thank Him by name for each stage along the way.",
    quiz: [
      { q: "What was the first thing God did when Israel cried out in Egypt?", options: ["Send a sign", "Hear and remember His covenant", "Punish Pharaoh", "Raise up an army"], correctIndex: 1, why: "In Ex 2:24-25, God hears, remembers, sees, and knows. Salvation begins with His attention." },
      { q: "What name does God reveal at the burning bush?", options: ["Elohim", "Adonai", "I AM (YHWH)", "El Shaddai"], correctIndex: 2, why: "Ex 3:14 reveals the eternal, self-existent God." },
      { q: "What did the blood of the Passover lamb protect?", options: ["Crops", "Livestock", "The firstborn", "Israel's wealth"], correctIndex: 2, why: "Ex 12 — the firstborn under the blood were spared. The lamb prefigures Christ." },
      { q: "In Exodus 20:2, which comes first, deliverance or Law?", options: ["Law first, then deliverance", "Deliverance first, then Law", "Simultaneous", "Unclear"], correctIndex: 1, why: `'${bible("Exodus 20:2 | I am … of Egypt")}…' Grace precedes commandment.` },
      { q: "What is the purpose of the tabernacle?", options: ["A place of sacrifice only", "So God can dwell among His people", "A storage tent for the Law", "A military headquarters"], correctIndex: 1, why: `Ex 25:8 — '${bible("Exodus 25:8 | they are … among them")}'` },
      { q: "What does the Red Sea crossing prefigure in the New Testament?", options: ["The wilderness wandering", "Baptism", "The exile", "The destruction of enemies"], correctIndex: 1, why: "1 Cor 10:1-2 — Paul calls it a baptism into Moses." },
      { q: "How does the Law function in the Story of God?", options: ["As a ladder to earn salvation", "As the shape of life for a people God has already saved", "As an arbitrary set of rules", "Only as a covenant for Jews"], correctIndex: 1, why: "The Law is the gift to a redeemed people, not the means of redemption." },
      { q: "John 1:14 connects the Incarnation to which Exodus theme?", options: ["The Law at Sinai", "The plagues on Egypt", "The tabernacle / God dwelling with His people", "The wilderness"], correctIndex: 2, why: "'The Word… dwelt [tabernacled] among us.' Jesus is the true tabernacle." },
    ],
  },

  /* ── WEEK 5 ───────────────────────────────────────────────── */
  {
    week: 5,
    title: "The Land, the Kings",
    tagline: "A nation tries to live with God in the middle.",
    scripture: {
      ref: "2 Samuel 7:12-13, 16",
      text:
        bible("2 Samuel 7:12-16 | And when … kingdom forever || Your house … established forever"),
    },
    memoryVerse: {
      ref: "2 Samuel 7:16",
      text:
        bible("2 Samuel 7:16"),
    },
    readingMinutes: 30,
    days: [
      { day: 1, label: "Read", title: "Be strong", passage: "Joshua 1:1-9",
        meditation: "After Moses comes Joshua, and the promise is the same: be strong and courageous, because the Lord goes with you. Where do you need that word today?" },
      { day: 2, label: "Meditate", title: "The cycle", passage: "Judges 2:11-23",
        meditation: "Sin, oppression, a cry for help, a deliverer, peace, and then sin again: this is the cycle of Judges, and it is the cycle of every unredeemed heart too. We need more than another judge; we need a Saviour." },
      { day: 3, label: "Pray", title: "Hannah's prayer", passage: "1 Samuel 1:9-20; 2:1-10",
        meditation: "A barren woman prays through tears, gives birth to Samuel, and then prays the song Mary will echo a thousand years later. Pray with Hannah today: the Lord lifts up the lowly." },
      { day: 4, label: "Apply", title: "A king like the nations", passage: "1 Samuel 8:4-22",
        meditation: "Israel demands a king so they can be like everyone else, and God grants it as a warning. Where in your life are you wanting to be 'like everyone else' instead of belonging to the Lord?" },
      { day: 5, label: "Journal", title: "A man after God's heart", passage: "1 Samuel 16:1-13",
        meditation: "God chooses the overlooked shepherd boy. 'The Lord looks on the heart.' Write today about what He sees in you that the world doesn't." },
      { day: 6, label: "Review", title: "David's covenant", passage: "2 Samuel 7:1-17",
        meditation: "David wants to build God a house, but God promises to build David one: a dynasty without end. This is the promise that runs straight to Christ, the Son of David." },
      { day: 7, label: "Rest", title: "The kingdom torn", passage: "1 Kings 11:1-13; 12:1-20",
        meditation: "Solomon's compromises tear the kingdom in two. If even the greatest king of David's line cannot hold it together, we need a King who will not fall." },
    ],
    lesson: [
      `The story moves from wilderness to land. Under Joshua, Israel enters Canaan. The walls of Jericho fall, the tribes settle, and the promise of land is at last fulfilled. But the book of Judges immediately shows what happens when the people forget the God who brought them in. Sin leads to oppression, oppression leads to crying out, crying out leads to a deliverer (a judge), the deliverer leads to peace, and then the whole cycle starts again. Judges ends with one of the bleakest sentences in Scripture: '${bible("Judges 21:25 ~")}' (21:25).`,
      `The people demand a king because they want to be like the nations. God grants their request with a warning and gives them Saul, who looks the part but loses the kingdom through impulsive disobedience. Then He sends Samuel to anoint a different kind of king: a shepherd boy from Bethlehem named David. '${bible("1 Samuel 16:7 | ^the LORD sees the heart ~")}' (1 Sam 16:7). David is a real human being (adulterer, murderer, repentant, psalmist), but at root he is a man whose heart belongs to God. And to David, God makes a staggering promise: a Son will reign on his throne forever (2 Sam 7).`,
      `This is the Davidic covenant, and it becomes one of the great threads running to Christ. Every subsequent king is measured against David. The prophets will sing of a Son of David who will reign in righteousness. When Gabriel appears to Mary, he will say: '${bible("Luke 1:32-33 | The Lord … Jacob forever ~")}' (Luke 1:32-33). The kingship of Christ is rooted here.`,
      "But the kings, even at their best, fail. David falls into adultery and arranges a murder to cover it. Solomon, the wisest man alive, marries foreign women and serves their gods. After Solomon, the kingdom splits, with ten northern tribes under Jeroboam and two southern tribes under Rehoboam. Both kingdoms slide. The north falls to Assyria in 722 BC, and the south, despite reformers like Hezekiah and Josiah, falls to Babylon in 586 BC. The temple is destroyed, the people are taken into exile, and the Davidic throne is empty.",
      "The story is not over, but the human kings have proven incapable of being the king God's people need. We are left waiting for a different kind of King, one who will not fail, whose throne really will be established forever, and who will lay down His life for His people rather than take theirs.",
    ],
    witnesses: [
      { who: "John Calvin", when: "AD 1559",
        quote: "Christ has been promised to all who, beholding His face in the law and the prophets, have heartily sought Him.",
        source: "Institutes II.x.4", sourceUrl: "https://www.ccel.org/ccel/calvin/institutes.html" },
      { who: "Charles Spurgeon", when: "AD 1885",
        quote: "Christ is the true David. He fought our Goliath, He gave us His own kingdom, He sits on the throne of His father David and will reign forever.",
        source: "Sermons on the Old Testament" },
    ],
    reflection: [
      "Where do you see the cycle of Judges (sin, suffering, crying out, deliverance, forgetting) in your own life?",
      "Israel wanted a king 'like the nations.' Where do you want to be like everyone else instead of belonging to the Lord?",
      "What does it mean that David is called a man after God's heart even after his terrible failures?",
      "How does the Davidic covenant deepen your sense of who Jesus is?",
    ],
    discussion: [
      "Read 1 Samuel 8 together. Why is it dangerous to want what 'everyone else has'?",
      "Walk through the rises and falls of David's life. What does his story teach about repentance?",
      "Trace the line from the Davidic covenant (2 Sam 7) to Jesus (Luke 1). What stands out to you?",
      "Why does the failure of the human kings drive the story toward a different kind of King?",
    ],
    practice: "Read one Psalm of David every day this week (Psalms 23, 32, 51, 63, 86, 103, and 138 are good choices). Pray it back to God, and notice how the king prays.",
    journalPrompt: "Where in your life have you wanted a 'king like the nations' (some leader, system, or strength to make you secure) instead of trusting the Lord? Tell Him about it, then read 2 Samuel 7:16 and rest in the King whose throne does not fall.",
    quiz: [
      { q: "What is the recurring cycle in the book of Judges?", options: ["Faithfulness, blessing, growth", "Sin, oppression, crying out, deliverance, sin again", "Conquest after conquest", "Peace forever"], correctIndex: 1, why: "The Judges cycle reveals the human heart's inability to remain faithful without a Saviour." },
      { q: "Why did Israel demand a king?", options: ["God commanded them to", "To be like the surrounding nations", "To organize the priesthood", "Samuel suggested it"], correctIndex: 1, why: "In 1 Sam 8:5 they ask for a king so they can be like everyone else, and God grants it as a warning." },
      { q: "What does the Lord look at when choosing a king?", options: ["Outward appearance", "Wealth", "The heart", "Military skill"], correctIndex: 2, why: `1 Sam 16:7 — '${bible("1 Samuel 16:7 | ^the LORD sees the heart")}'` },
      { q: "What does God promise David in 2 Samuel 7?", options: ["More land", "A son who will reign forever", "Wealth", "Victory over all enemies"], correctIndex: 1, why: "This is the Davidic covenant: a throne established forever, fulfilled in Christ." },
      { q: "What does the Davidic covenant become in the New Testament?", options: ["Obsolete", "Fulfilled in Jesus, the Son of David", "Reapplied to Israel only", "Symbolic"], correctIndex: 1, why: "In Luke 1:32-33 Gabriel tells Mary her Son will reign on David's throne forever." },
      { q: "Why did the kingdom of Israel split?", options: ["A foreign invasion", "Solomon's compromise with foreign gods", "Famine", "Civil war over land"], correctIndex: 1, why: "As 1 Kings 11 shows, Solomon's disobedience led to the tearing of the kingdom." },
      { q: "What happened to the southern kingdom of Judah in 586 BC?", options: ["It conquered Egypt", "Babylon destroyed Jerusalem and the temple, sent people into exile", "It became a republic", "Persia conquered it"], correctIndex: 1, why: "The Babylonian exile is a hinge in the Story." },
      { q: "What does the failure of every human king finally drive the story toward?", options: ["Abandoning the idea of kingship", "A new earthly dynasty", "A King who will not fail: Jesus Christ", "Pure democracy"], correctIndex: 2, why: "The longing for a faithful King is fulfilled only in Christ." },
    ],
  },

  /* ── WEEK 6 ───────────────────────────────────────────────── */
  {
    week: 6,
    title: "The Prophets' Cry",
    tagline: "When the kings failed, God sent voices.",
    scripture: {
      ref: "Jeremiah 31:31, 33-34",
      text:
        bible("Jeremiah 31:31-34 | Behold, the … of Judah || I will … My people || For I will … no more"),
    },
    memoryVerse: {
      ref: "Micah 6:8",
      text:
        bible("Micah 6:8"),
    },
    readingMinutes: 28,
    days: [
      { day: 1, label: "Read", title: "Holy, holy, holy", passage: "Isaiah 6:1-8",
        meditation: `Isaiah sees the Lord and is undone. The throne is filled, the seraphim cry out, his lips burn with a coal, and then he says, '${bible("Isaiah 6:8 | Here am … Send me")}' A true encounter with God always sends us out.` },
      { day: 2, label: "Meditate", title: "What does the Lord require?", passage: "Micah 6:6-8",
        meditation: "Micah strips religion down to its bones: do justice, love kindness, walk humbly. Memorize it, and then live it." },
      { day: 3, label: "Pray", title: "Suffering servant", passage: "Isaiah 53",
        meditation: "Seven hundred years before the cross, Isaiah sees it: pierced for our transgressions, crushed for our iniquities, by his wounds we are healed. Read it slowly, and as you pray, marvel that God had this in mind all along." },
      { day: 4, label: "Apply", title: "A new heart", passage: "Ezekiel 36:24-28",
        meditation: "God promises to take out our heart of stone, give us a heart of flesh, and put His Spirit in us. Pentecost will fulfill this promise. Where do you still have a heart of stone? Ask Him for the gift." },
      { day: 5, label: "Journal", title: "The exile is real", passage: "Lamentations 3:19-26",
        meditation: `In the rubble of Jerusalem, the prophet writes: '${bible("Lamentations 3:22-23 | His mercies … Your faithfulness")}' Write today about a place of ruin in your life where mercy is still new this morning.` },
      { day: 6, label: "Review", title: "The dry bones", passage: "Ezekiel 37:1-14",
        meditation: "In a valley of dry bones, the breath of God brings the dead to life. Resurrection is not an idea the New Testament grafted on; it is woven into the prophets. So hope for what looks dead." },
      { day: 7, label: "Rest", title: "Behold, I am doing a new thing", passage: "Isaiah 43:18-21",
        meditation: "Even in exile, God speaks of something new. The past does not have the final word, so rest in that today." },
    ],
    lesson: [
      "After the kings failed, God did not go silent. He sent the prophets — voices crying in the courts of kings, in the streets of the cities, in the rubble of exile. They are not crystal-ball predictors but covenant lawyers, calling Israel back to the God who made them His own. Their message is consistent: you have broken the covenant; judgment is real; but God will not be done with you. There is hope on the other side of the fire.",
      "Isaiah, Jeremiah, Ezekiel, Daniel, and the Twelve each speak into a particular moment, but together they say the same essential things. Justice and mercy go together (Micah 6:8). Worship without right living is offensive to God (Isaiah 1, Amos 5). The pride of nations will be brought low (Obadiah, Nahum). And in the middle of it all, the prophets see, dimly but unmistakably, a coming Person and a coming covenant.",
      "Isaiah sees a Servant who is despised and rejected, pierced for our transgressions, bearing our iniquities, and dying our death (Isa 52:13–53:12). Seven hundred years before Calvary, the cross is sketched in remarkable detail. Jeremiah sees a new covenant written not on stone but on hearts (Jer 31:31-34). Ezekiel sees God Himself coming as Shepherd to gather a scattered flock (Ez 34), and breathing on dry bones until they live (Ez 37). Joel sees the Spirit poured out on all flesh (Joel 2:28-32). Malachi sees a forerunner preparing the way of the Lord (Mal 3:1; 4:5).",
      "The prophets also keep alive the global vision first given to Abraham: the day is coming when the nations will stream to Mount Zion (Isaiah 2), when all the families of the earth will bring tribute, when the knowledge of the Lord will cover the earth as the waters cover the sea (Hab 2:14). The Old Testament does not end as a parochial story but with a great horizon in view.",
      "And then it ends in silence. After Malachi, no prophet speaks for four hundred years. The temple is rebuilt and the city repopulated, but the glory has not returned. The Davidic throne is still empty, the new covenant is still to come, and the Servant has not yet appeared. The people wait through a long Advent.",
    ],
    witnesses: [
      { who: "Augustine", when: "AD 397",
        quote: "The New Testament is in the Old concealed; the Old is in the New revealed.",
        source: "Questions on the Heptateuch, 2.73" },
      { who: "Karl Barth", when: "AD 1956",
        quote: "The prophet is not a man who can see further than other men. He is a man who can see what other men ought to see and have failed to see.",
        source: "Church Dogmatics" },
    ],
    reflection: [
      "Where in your own life do you most need to hear the prophets' cry to 'do justice, love kindness, walk humbly'?",
      "Read Isaiah 53. Which line is most striking when you remember it was written seven hundred years before Christ?",
      "Where do you still have a 'heart of stone' that needs God's promise of a new heart?",
      "The prophets kept alive hope for the nations. How is God using you, even now, in that global vision?",
    ],
    discussion: [
      "What does Micah 6:8 require that we tend to ignore in our church cultures?",
      "Read Isaiah 53 aloud. How does it deepen your understanding of the cross?",
      "Discuss the new-covenant promise of Jeremiah 31. Where do you see it fulfilled in your life?",
      "Where is your group called to be a 'prophetic voice' in your city, not by predicting the future but by calling people back to God?",
    ],
    practice: "Choose one injustice in your neighborhood, workplace, or city this week, and take one concrete step, such as a conversation, a gift, a vote, or a visit. The prophets refuse to separate worship from action.",
    journalPrompt: `Write Jeremiah 31:33 in your own hand: '${bible("Jeremiah 31:33 | I will put … on their hearts")}' Ask the Spirit to write one specific command on your heart this week and to make you the kind of person who does it without being told.`,
    quiz: [
      { q: "What is the prophets' core message to Israel?", options: ["Predict the future precisely", "Call God's people back to covenant faithfulness", "Establish a new religion", "Replace the kings"], correctIndex: 1, why: "The prophets are covenant lawyers, calling the people back to the God of the covenant." },
      { q: "What does Micah 6:8 say the Lord requires?", options: ["Sacrifices in great quantity", "Prosperity for the temple", "Do justice, love kindness, walk humbly with God", "Strict legal observance"], correctIndex: 2, why: "The prophets refuse to separate worship from righteous living." },
      { q: "Whom does Isaiah 53 describe?", options: ["A great king", "A suffering servant who bears the sin of many", "Israel as a nation", "The Messiah only in vague terms"], correctIndex: 1, why: "Isaiah 53 sketches the cross seven centuries before Calvary." },
      { q: "What is the 'new covenant' Jeremiah promises?", options: ["The Law on stone, again", "The Law written on hearts; sins forgiven and remembered no more", "A new nation", "Only for foreigners"], correctIndex: 1, why: "The promise of Jer 31:31-34 is fulfilled in Christ at the Last Supper." },
      { q: "What does Ezekiel 36 promise God will do with the heart?", options: ["Leave it untouched", "Replace the heart of stone with a heart of flesh", "Harden it further", "Examine it only"], correctIndex: 1, why: "A new heart and a new Spirit: the gift of Pentecost, sketched in advance." },
      { q: "What vision does Ezekiel 37 give of resurrection?", options: ["Only a future hope", "Dry bones receiving God's breath and living", "A purely metaphorical idea", "Reincarnation"], correctIndex: 1, why: "In the valley of dry bones, the Spirit of God gives resurrection life." },
      { q: "What does Joel 2 promise about the Spirit?", options: ["Only for prophets", "Poured out on all flesh: sons, daughters, old, young, servants", "Restricted to Israel", "Only at the temple"], correctIndex: 1, why: "Fulfilled at Pentecost (Acts 2)." },
      { q: "How does the Old Testament end?", options: ["With Israel restored to glory", "In silence, awaiting fulfillment", "With the Messiah's arrival", "With a new temple built"], correctIndex: 1, why: "After Malachi come four hundred years of silence, a long Advent." },
    ],
  },

  /* ── WEEK 7 ───────────────────────────────────────────────── */
  {
    week: 7,
    title: "The Word Made Flesh",
    tagline: "The whole story comes down to a baby in a manger.",
    scripture: {
      ref: "John 1:14",
      text:
        bible("John 1:14"),
    },
    memoryVerse: {
      ref: "Luke 2:10-11",
      text:
        bible("Luke 2:10-11 | Do not … the Lord"),
    },
    readingMinutes: 32,
    days: [
      { day: 1, label: "Read", title: "Behold your King", passage: "Matthew 1-2",
        meditation: "Matthew gives us a genealogy, an angel, a dream, foreign kings bowing, a desperate ruler murdering children, and a flight to Egypt. Jesus' arrival is no fairy tale. This is the real world, broken and beloved, and the King has come into it." },
      { day: 2, label: "Meditate", title: "The Kingdom is at hand", passage: "Mark 1:14-15",
        meditation: "Jesus opens His public ministry by announcing the Kingdom: the reign of God is breaking in. Repent and believe, which means turn around and receive." },
      { day: 3, label: "Pray", title: "Blessed are…", passage: "Matthew 5:1-12",
        meditation: "The Sermon on the Mount opens by overturning every measure of blessedness the world uses. Pray slowly through the Beatitudes today and ask which one is calling you forward." },
      { day: 4, label: "Apply", title: "I have compassion", passage: "Mark 6:30-44",
        meditation: "He sees the crowd, has compassion on them, and feeds them. This is who Jesus is, and who His Church is supposed to be. Who is the crowd in your line of sight?" },
      { day: 5, label: "Journal", title: "Who do you say that I am?", passage: "Mark 8:27-30",
        meditation: "Jesus asks the question He asks every generation. Write your own answer today, not Peter's or the catechism's." },
      { day: 6, label: "Review", title: "I AM", passage: "John 8:48-59",
        meditation: `'${bible("John 8:58 | ^before Abraham … born, I am")}' Jesus claims the divine name, and they pick up stones. The Jesus of the Gospels leaves no middle option: He is either a blasphemer or He is God.` },
      { day: 7, label: "Rest", title: "The transfiguration", passage: "Matthew 17:1-8",
        meditation: `Three disciples see Jesus' glory unveiled, with Moses and Elijah standing beside Him. The Father speaks: '${bible("Mark 9:7 | This is … beloved Son || Listen to Him")}' So listen today, because He is the climax of the Story.` },
    ],
    lesson: [
      "After four hundred years of prophetic silence, an angel appears to a teenage girl in a backwater town and tells her she will bear the Son of God. Mary says yes. Joseph, told in a dream, takes her as his wife. They travel for a census, and in the back of a stable in Bethlehem, the city of David, exactly as Micah had foretold (Mic 5:2), the Word becomes flesh. Angels sing to shepherds, Magi bring gifts from the east, and a jealous king kills children. The Saviour starts His life as a refugee in Egypt. The Incarnation is at once the most disruptive event in human history and the quietest.",
      `Jesus grows up. At thirty He is baptized by John in the Jordan. The Spirit descends and the Father speaks, so the Trinity is on display. He spends forty days in the wilderness, where the same enemy who deceived Adam tries the second Adam and loses. Then Jesus begins to preach: '${bible("Mark 1:15 | The time is fulfilled || and the … the gospel ~")}' (Mk 1:15). The kingdom Israel had waited for was not a political restoration but the reign of God Himself, present in the person of Jesus. Where He is, the kingdom is.`,
      "His teaching is unlike anything the world had ever heard. The Sermon on the Mount (Matt 5–7) overturns every conventional measure of blessedness, righteousness, and reward. The Pharisees' fastidious obedience is shown to be hollow. The poor in spirit are blessed, enemies are to be loved, the Father sees in secret, and the kingdom belongs to children. Read it slowly and you will find it cuts deeper than any law could.",
      "He does what no prophet had done. He forgives sins (Mk 2), stills storms (Mk 4), and raises the dead (Lk 7, Jn 11). He cleanses lepers, gives sight to the blind, and feeds five thousand from a boy's lunch. He eats with sinners and is criticized for it. He weeps, and He prays through the night. Angry at hypocrisy and tender with the broken, He is both the most attractive and the most demanding person ever to walk the earth.",
      `And He keeps saying things only God can say. '${bible("John 6:35 | I am the … of life")}' '${bible("John 8:12 | I am the … the world")}' '${bible("John 11:25 | I am the … the life")}' '${bible("John 10:30")}' '${bible("John 8:58 | ^before Abraham … born, I am")}' The Gospels do not present a great teacher who was later turned into a god. They present a man who claimed from the beginning to be God and who asked every person He met one question: who do you say that I am? That question has not changed.`,
    ],
    witnesses: [
      { who: "C.S. Lewis", when: "AD 1952",
        quote: "A man who was merely a man and said the sort of things Jesus said would not be a great moral teacher. He would either be a lunatic — on a level with the man who says he is a poached egg — or else he would be the Devil of Hell.",
        source: "Mere Christianity" },
      { who: "Athanasius", when: "AD 318",
        quote: "He was made man that we might be made God.",
        source: "On the Incarnation", sourceUrl: "https://www.ccel.org/ccel/athanasius/incarnation.html" },
    ],
    crosswalk: [
      { catechism: "Heidelberg", refs: "Lord's Day 14-15 (Q35-39) — the incarnation and ministry of Christ" },
      { catechism: "Westminster Shorter", refs: "Q21-23 — the person and offices of Christ" },
    ],
    reflection: [
      "What does it change to know the King of the universe was born in a stable?",
      "Where in your life does the kingdom of God need to break in?",
      "Read the Beatitudes (Matt 5:3-12) and ask: which one is most foreign to me? Why?",
      "Jesus' question to Peter is His question to you: who do you say that I am? Answer honestly today.",
    ],
    discussion: [
      "Read Luke 2:1-20 aloud. What strikes you about how God chose to enter the world?",
      "Pick one of Jesus' 'I am' statements and discuss what it claims and what it offers.",
      "Discuss Lewis's trilemma. Why does he rule out 'great moral teacher' and leave 'liar, lunatic, or Lord' as the real options?",
      "What does it look like for our group to live as people of the kingdom in our city this week?",
    ],
    practice: "Read one Gospel straight through this week (Mark is the shortest, at about ninety minutes). Don't analyze it; just meet Him.",
    journalPrompt: `Write your answer to Jesus' question to Peter: '${bible("Matthew 16:15 | Who do … say I am")}' Set aside what you've been taught and what you think you should say. What do you actually believe about Him today?`,
    quiz: [
      { q: "Where was Jesus born, and what prophet predicted it?", options: ["Nazareth, Isaiah", "Bethlehem, Micah", "Jerusalem, Malachi", "Capernaum, Jeremiah"], correctIndex: 1, why: "Bethlehem, the city of David, exactly as Micah 5:2 foretold." },
      { q: "What was the first message Jesus preached?", options: ["Love your enemies", "The kingdom of God is at hand", "Repent of your sins", "Follow me"], correctIndex: 1, why: "In Mark 1:15 Jesus announces that the kingdom has arrived." },
      { q: "Where does the Sermon on the Mount appear?", options: ["John 14-16", "Matthew 5-7", "Luke 15", "Mark 4"], correctIndex: 1, why: "Matthew 5-7 is the manifesto of Jesus' kingdom." },
      { q: "Which 'I am' statement is NOT in the Gospel of John?", options: ["I am the bread of life", "I am the way, the truth, and the life", "I am the resurrection and the life", "I am the Son of David"], correctIndex: 3, why: "All the great 'I am' statements are in John, where Jesus claims the divine name." },
      { q: "What does Jesus' baptism reveal?", options: ["His humanity only", "The Trinity (Father, Son, Spirit) on display", "His repentance from sin", "His break with John"], correctIndex: 1, why: "In Mt 3:16-17 the Son is baptized, the Spirit descends, and the Father speaks." },
      { q: "Why does Lewis say 'great moral teacher' is not an option for Jesus?", options: ["Because He was too radical", "Because of what He claimed about Himself, which only God or a madman could say", "Because He performed miracles", "Because of the resurrection"], correctIndex: 1, why: "Jesus' claims about Himself make 'merely a good teacher' impossible." },
      { q: "What did Jesus' miracles point to?", options: ["His power for its own sake", "Signs that the kingdom of God had broken into the world", "His ability to attract crowds", "His superiority over other teachers"], correctIndex: 1, why: "The miracles are signs of the kingdom, showing sickness, death, and chaos giving way to the reign of God." },
      { q: "What is Jesus' question to every generation?", options: ["What will you do for me?", "Are you saved?", "Who do you say that I am?", "Where is your faith?"], correctIndex: 2, why: "Mark 8:29 records the question that hangs over the whole Story." },
    ],
  },

  /* ── WEEK 8 ───────────────────────────────────────────────── */
  {
    week: 8,
    title: "The Cross and the Empty Tomb",
    tagline: "This is the hinge of history, and everything else gathers around it.",
    scripture: {
      ref: "1 Corinthians 15:3-4",
      text:
        bible("1 Corinthians 15:3-4"),
    },
    memoryVerse: {
      ref: "Romans 5:8",
      text:
        bible("Romans 5:8"),
    },
    readingMinutes: 35,
    days: [
      { day: 1, label: "Read", title: "Not as I will", passage: "Matthew 26:36-46",
        meditation: "In Gethsemane the Son sweats blood and prays for the cup to pass. It does not, and He yields. True obedience is rarely without anguish." },
      { day: 2, label: "Meditate", title: "Pierced for our transgressions", passage: "Isaiah 53:4-12",
        meditation: "Read again the song the prophet sang seven centuries before. Substitution is not a clever theological idea but the heart of the cross." },
      { day: 3, label: "Pray", title: "Father, forgive them", passage: "Luke 23:32-49",
        meditation: "The Saviour's first words from the cross are forgiveness. Pray today with the forgiveness He bought hanging in the air around you." },
      { day: 4, label: "Apply", title: "It is finished", passage: "John 19:28-37",
        meditation: "Tetelestai means 'paid in full.' The accounting is done and the debt is closed, so live today as someone whose ledger is settled." },
      { day: 5, label: "Journal", title: "He is not here", passage: "Luke 24:1-12",
        meditation: `The women come to a tomb and find it empty. The angels say: '${bible("Matthew 28:6 | He is not … has risen")}.' Write today about what difference an empty tomb makes in your everyday life this week.` },
      { day: 6, label: "Review", title: "The road to Emmaus", passage: "Luke 24:13-35",
        meditation: "The risen Christ opens the Scriptures and reveals Himself in the breaking of bread. He is doing the same today wherever His people gather around Word and Supper." },
      { day: 7, label: "Rest", title: "Doubting Thomas", passage: "John 20:24-29",
        meditation: "The risen Jesus does not rebuke Thomas but invites him to touch the wounds. The scars have not been erased; they have been glorified. Bring your doubts to those wounds." },
    ],
    lesson: [
      "The Gospels spend an unusual amount of their pages on the last week of Jesus' life. Mark gives a third of his book to it. They knew what was at stake. The cross is not an unfortunate detour from a moral teaching career; it is the destination. Jesus told His disciples again and again that He must suffer, die, and rise (Mk 8:31; 9:31; 10:33-34). He set His face toward Jerusalem deliberately (Lk 9:51). Calvary is where the whole story has been heading since Genesis 3:15.",
      "What is happening on the cross? The New Testament uses several images, each of which captures something true. It is a sacrifice: the Lamb of God taking away the sin of the world (Jn 1:29; Heb 9). It is a ransom, with Jesus giving His life as a ransom for many (Mk 10:45; 1 Tim 2:6). It is a substitution, because He bore our sin in His body on the tree (1 Pet 2:24; 2 Cor 5:21). It is a triumph over evil, disarming the rulers and authorities, putting them to open shame (Col 2:15). It is a demonstration of love, for God shows His love for us in that while we were still sinners, Christ died for us (Rom 5:8). Each image is true, and together they reveal love and justice meeting in one act.",
      "And then, three days later, the tomb is empty. This is not a metaphor or a wishful symbol. The Gospels say a stone was rolled away, an angel was sitting on it, the body was gone, and the risen Jesus appeared to women first, then to Peter, then to the eleven, then to two on a road, then to five hundred at once (1 Cor 15:6). Skeptics have tried for two thousand years to explain it away. The simplest explanation is the one the early Christians gave: He is risen.",
      `The resurrection is the vindication of the Cross. If Jesus stayed dead, the cross was a failure. Because He rose, the cross was a triumph. Death itself, the great fracture introduced in Genesis 3, has been broken. Paul puts it plainly: '${bible("1 Corinthians 15:17-18 | ^if Christ … have perished ~")}' (1 Cor 15:17-18). The whole Christian faith hangs on a historical claim: a body that was dead Friday afternoon was alive Sunday morning.`,
      "Because He rose, the Story changes shape. Death is no longer the end, and sin no longer has the final word. The kingdom Jesus announced is now unstoppable, because the King is alive forever. Everything we will walk through in the next four weeks flows from this morning: the Spirit poured out, the Church spreading to the ends of the earth, the letters explaining what it all means, and the new heaven and new earth. Easter is the engine of the world.",
    ],
    witnesses: [
      { who: "Anselm of Canterbury", when: "AD 1098",
        quote: "You have not yet considered how heavy the weight of sin is.",
        source: "Cur Deus Homo", sourceUrl: "https://www.ccel.org/ccel/anselm/basic_works.html" },
      { who: "John Stott", when: "AD 1986",
        quote: "I could never myself believe in God if it were not for the cross… in the real world of pain, how could one worship a God who was immune to it?",
        source: "The Cross of Christ" },
    ],
    crosswalk: [
      { catechism: "Heidelberg", refs: "Lord's Day 15-17 (Q37-45) — the suffering, death, and resurrection of Christ" },
      { catechism: "Westminster Shorter", refs: "Q25-28 — the atonement and resurrection" },
    ],
    reflection: [
      "Which image of the cross (sacrifice, ransom, substitution, triumph, or love) speaks most strongly to you today, and why?",
      "Where do you still need to receive 'it is finished' as the final word over a particular sin or wound?",
      "What changes in your daily life because the tomb is actually empty?",
      "If the resurrection is true, what fear in your life is no longer reasonable?",
    ],
    discussion: [
      "Walk through 1 Corinthians 15:1-19. What does Paul say is at stake in the resurrection?",
      "Have each person share the image of the atonement (sacrifice, ransom, and so on) that has shaped them most.",
      "What would change about the way our group lives if we believed Easter as concretely as we believe Friday?",
      "Why is it significant that the risen Jesus still bears the scars?",
    ],
    practice: "Take communion at your local church this week, or with your family at your kitchen table if your tradition allows. Receive bread and cup as people whose King has died and is alive again.",
    journalPrompt: "Write a letter to the risen Jesus today. Tell Him what difference His resurrection has actually made in your life, and where you still need to live in the light of it.",
    quiz: [
      { q: "How much of the Gospels is given to Jesus' last week?", options: ["A small fraction", "About a third of Mark", "Just the final chapter", "It is barely mentioned"], correctIndex: 1, why: "The Gospel writers knew the cross and resurrection were the climax of the Story." },
      { q: "Which is NOT a New Testament image of what Christ did on the cross?", options: ["Sacrifice", "Ransom", "Substitution", "Self-improvement strategy"], correctIndex: 3, why: "Sacrifice, ransom, substitution, triumph, and the demonstration of love are all biblical images. The cross is not a self-help device." },
      { q: "What does 'tetelestai' (Jn 19:30) mean?", options: ["I am tired", "It is paid in full / finished", "I am suffering", "Forgive them"], correctIndex: 1, why: "It is an accounting term meaning the debt is fully settled, and it was Christ's final word from the cross." },
      { q: "Who was the first to see the risen Jesus?", options: ["Peter", "John", "The women at the tomb", "Mary the mother of Jesus"], correctIndex: 2, why: "All four Gospels record the women as the first witnesses, which is striking in a culture where women's testimony was not legally accepted." },
      { q: "According to Paul (1 Cor 15:17), what happens if Christ is not raised?", options: ["His teaching still stands", "We are still in our sins", "Christianity is still a good moral system", "Nothing changes"], correctIndex: 1, why: "The whole faith hangs on the historical resurrection." },
      { q: "What does Romans 5:8 reveal about when Christ died for us?", options: ["After we cleaned up our lives", "While we were still sinners", "Only for the morally serious", "Only for the elect"], correctIndex: 1, why: "Love comes first; love does not wait for worthiness." },
      { q: "Why are Jesus' resurrection wounds significant?", options: ["They prove He is the same person", "They are the only blemishes in heaven", "Glory does not erase the price of love", "All of the above"], correctIndex: 3, why: "Thomas touches them, and the Lamb in Revelation 5 is described as 'as though slain.' Love's scars are glorified rather than hidden." },
      { q: "What does the resurrection mean for the kingdom Jesus announced?", options: ["It is paused until His return", "It is unstoppable because the King is alive forever", "It is only spiritual now", "It is conditional on our faithfulness"], correctIndex: 1, why: "Death cannot stop a kingdom whose King is alive forever." },
    ],
  },

  /* ── WEEK 9 ───────────────────────────────────────────────── */
  {
    week: 9,
    title: "The Spirit Poured Out",
    tagline: "The Church begins when God Himself comes to dwell in His people.",
    scripture: {
      ref: "Acts 2:1-4",
      text:
        bible("Acts 2:1-4"),
    },
    memoryVerse: {
      ref: "Acts 1:8",
      text:
        bible("Acts 1:8"),
    },
    readingMinutes: 30,
    days: [
      { day: 1, label: "Read", title: "Wait for the promise", passage: "Acts 1:1-11",
        meditation: "Before they go anywhere, they wait. The Church does not begin by strategy; it begins by waiting on the Spirit. Where do you need to wait this week?" },
      { day: 2, label: "Meditate", title: "Fire on every head", passage: "Acts 2:1-13",
        meditation: "Tongues of fire rest on each one of them, not only on the apostles or only on the men. As Joel said, the Spirit is for all flesh, not for Jews alone." },
      { day: 3, label: "Pray", title: "Peter's sermon", passage: "Acts 2:14-41",
        meditation: "Peter, who denied Jesus only weeks ago, now preaches Christ crucified and risen, and three thousand believe. The Spirit makes cowards bold, so ask for that boldness." },
      { day: 4, label: "Apply", title: "Devoted", passage: "Acts 2:42-47",
        meditation: "The early Church gave itself to the apostles' teaching, fellowship, the breaking of bread, and prayer. Where do you find each of these in your week, and which is weakest?" },
      { day: 5, label: "Journal", title: "All believers had everything in common", passage: "Acts 4:32-37",
        meditation: "Radical generosity flowed naturally from the Spirit-filled community. Write today about what your own holding-on says about your trust in God." },
      { day: 6, label: "Review", title: "Even to the Gentiles", passage: "Acts 10:34-48",
        meditation: "Peter watches the Holy Spirit fall on Gentiles, and his theology has to catch up. What has God done in your life that your theology is still catching up to?" },
      { day: 7, label: "Rest", title: "I will build my Church", passage: "Matthew 16:13-19",
        meditation: `Jesus said it before Pentecost: '${bible("Matthew 16:18 | I will … My church")}.' Two thousand years later the building is still going on, and He has not put down His tools. Rest in that today.` },
    ],
    lesson: [
      "The book of Acts is sometimes called the Acts of the Apostles, but it could just as truly be called the Acts of the Holy Spirit. Forty days after the resurrection, Jesus ascends to the Father. Ten days after that, at the festival of Pentecost, the Spirit He had promised comes. There is the sound of wind and the sight of fire, the gift of tongues and the boldness of Peter, and three thousand are baptized in one day as the Church is born.",
      "Pentecost is not the start of a new thing as much as the climax of the Old Testament's longing. The Spirit Joel saw poured out on all flesh, the Spirit Ezekiel saw breathing on dry bones, the Spirit Jeremiah linked to the new covenant written on hearts — that Spirit has now come. The God who once dwelled in a tabernacle and then in a temple now dwells in His people. Every believer becomes, as Paul will later say, a temple of the Holy Spirit (1 Cor 6:19). The presence of God is no longer geographical but personal.",
      "What does the Spirit do? He convicts of sin (Jn 16:8), unites the believer to Christ (Rom 8:9-11), pours God's love into our hearts (Rom 5:5), produces the fruit of love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, and self-control (Gal 5:22-23), gives gifts for the building up of the Church (1 Cor 12), and empowers witness (Acts 1:8). Without Him there is no Christian life, but with Him the most ordinary believer can do what only God can do.",
      "Acts traces the Spirit's drive outward, from Jerusalem (Acts 1–7) to Judea and Samaria (Acts 8–12) and on to the ends of the earth (Acts 13–28). Persecution scatters the Church and the gospel spreads further. Peter sees the Spirit fall on Gentiles in Cornelius's house and his theology has to expand to fit what God has done. Paul travels three missionary journeys and writes letters that will shape the Church forever. The book has a deliberately open ending, with Paul preaching in Rome 'with all boldness and without hindrance.' The story is still being written.",
      "The Church is not a building or a denomination, and ultimately it is not even an institution. It is the people in whom the Spirit dwells, gathered around Word and Supper and sent into the world as witnesses. From Pentecost to today that one Body has grown to two and a half billion people across every nation on earth, just as Jesus said the kingdom would (Matt 13:31-33). Wherever you are reading this, you are part of that body, and you are not alone in the world.",
    ],
    witnesses: [
      { who: "John Chrysostom", when: "AD 397",
        quote: "The Church is the place where the Spirit lives. Without the Spirit, what we call the Church is only an empty building.",
        source: "Homilies on Acts" },
      { who: "Catherine of Siena", when: "AD 1370",
        quote: "If you are what you ought to be, you will set fire to all Italy, and not only yonder.",
        source: "Letter 368, to Stefano Maconi" },
    ],
    traditions: [
      { tradition: "The Spirit poured out, still poured out",
        voice: "The same Spirit poured out at Pentecost is poured out today — with tongues, prophecy, healing, and miraculous works available to every believer who asks. The gifts of 1 Corinthians 12 are not historical artifacts; they are the ongoing equipment of the Church." },
      { tradition: "The Spirit's ordinary, deeper work",
        voice: "The Spirit is fully present and active today in regenerating hearts, sanctifying believers, and empowering preaching of the Word. The dramatic sign-gifts of the apostolic era served to authenticate the apostles' unique role in laying the Church's foundation; what remains today is the Spirit's deeper, ordinary work through Word and Table." },
      { tradition: "The Spirit through the mysteries",
        voice: "The Spirit is received in baptism and indwells the Church through her holy mysteries, made present whenever the Body of Christ gathers. The whole life of the Church is a Pentecost — the Spirit-bearing Body of Christ." },
      { tradition: "The Spirit ordinary and extraordinary together",
        voice: "The Spirit is given in baptism and the laying-on of hands, sustains the believer through the gathered means of grace, and animates the Body of Christ. The ordinary graces and the charismatic gifts are gifts of the same Spirit for the building up of the Church." },
    ],
    crosswalk: [
      { catechism: "Heidelberg", refs: "Lord's Day 20-21 (Q53-55) — the Holy Spirit and the Church" },
      { catechism: "Westminster Shorter", refs: "Q31-32, 35-36 — effectual calling, sanctification, the Spirit's work" },
    ],
    reflection: [
      "When did you first become aware of the Holy Spirit in your own life? Or are you still asking?",
      "Which fruit of the Spirit (Gal 5:22-23) is most growing in you right now? Which is weakest?",
      "What gift has the Spirit given you for the building up of the Church? How are you using it?",
      "Where is the Spirit calling you to be a witness this week, and what is keeping you from it?",
    ],
    discussion: [
      "Read Acts 2 aloud as a group. What strikes you about how the Church began?",
      "Discuss the early Church's life in Acts 2:42-47. Which element is hardest to recover in our setting?",
      "Read the three tradition voices on the Spirit above. Where do you see truth in each?",
      "What would change in our group if we genuinely waited on the Spirit before our gatherings?",
    ],
    practice: "Every day this week, ask the Father in your own words for a fresh filling of the Holy Spirit, and watch what He does.",
    journalPrompt: "Write Acts 1:8 in your own hand. Then write the names of three people in your life who do not yet know Jesus. Pray over them daily this week as one of His witnesses.",
    quiz: [
      { q: "When did the Holy Spirit come on the disciples in fullness?", options: ["At Jesus' baptism", "At the Last Supper", "On the day of Pentecost", "During the Ascension"], correctIndex: 2, why: "Acts 2 — fifty days after Passover, ten after the Ascension." },
      { q: "What does Joel 2 (quoted in Acts 2) say about the Spirit?", options: ["Poured out only on prophets", "Poured out on all flesh — sons, daughters, old, young, servants", "Restricted to Jewish leaders", "Only at the temple"], correctIndex: 1, why: "Acts 2:17-18 — the Spirit is universal in the new covenant." },
      { q: "What four practices marked the early Church in Acts 2:42?", options: ["Preaching, fasting, fasting, prayer", "Apostles' teaching, fellowship, breaking of bread, prayer", "Singing, giving, serving, sending", "Healing, prophesying, casting out, baptizing"], correctIndex: 1, why: "These four are the core of Christian gathering and still matter today." },
      { q: "What was Peter's response to seeing the Spirit fall on Gentiles in Acts 10?", options: ["He refused to accept them", "His theology had to catch up to what God had done", "He returned to Jerusalem in shame", "Nothing happened"], correctIndex: 1, why: "Peter realizes God's covenant is wider than he thought, and the same pattern holds today." },
      { q: "According to the lesson, where does the Spirit now dwell?", options: ["In the temple in Jerusalem", "In gold-plated arks", "In every believer, who is now a temple of the Spirit", "In a special class of holy people"], correctIndex: 2, why: "1 Cor 6:19 — every believer is the new temple." },
      { q: "What does the Spirit produce in a believer's life (Gal 5)?", options: ["Wealth, success, popularity", "Love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, self-control", "Tongues only", "Knowledge of secret things"], correctIndex: 1, why: "The fruit of the Spirit is the slow shape of Christ formed in us." },
      { q: "How does the book of Acts end?", options: ["With Paul executed in Rome", "With the gospel finishing its course", "Open-ended, with Paul preaching boldly in Rome", "With the second coming"], correctIndex: 2, why: "Acts 28:31 leaves the book deliberately open. The story of the Spirit's work is still being written." },
      { q: "What is the Church, fundamentally?", options: ["A building", "An institution", "A denomination", "The people in whom the Spirit dwells, gathered around Word and Supper, sent as witnesses"], correctIndex: 3, why: "The Church is the Spirit-filled Body of Christ in the world, not a place or a programme." },
    ],
  },

  /* ── WEEK 10 ──────────────────────────────────────────────── */
  {
    week: 10,
    title: "The Letters",
    tagline: "How the early Church understood what God had done.",
    scripture: {
      ref: "Ephesians 2:8-10",
      text:
        bible("Ephesians 2:8-10"),
    },
    memoryVerse: {
      ref: "Romans 8:1",
      text:
        bible("Romans 8:1 | ^there is … Christ Jesus"),
    },
    readingMinutes: 30,
    days: [
      { day: 1, label: "Read", title: "No condemnation", passage: "Romans 8:1-17",
        meditation: "Read it aloud. There is therefore now no condemnation. Let that be the air you breathe this week." },
      { day: 2, label: "Meditate", title: "By grace through faith", passage: "Ephesians 2:1-10",
        meditation: "We were dead in sin and then made alive, not because we earned it but by grace, through faith, and for good works. The order matters." },
      { day: 3, label: "Pray", title: "The mind of Christ", passage: "Philippians 2:1-11",
        meditation: "This is the hymn of Christ, who, though equal with God, emptied Himself. Pray that the same mind would be in you." },
      { day: 4, label: "Apply", title: "Put on love", passage: "Colossians 3:1-17",
        meditation: "Set your mind on things above. Put off the old self; put on compassion, kindness, humility, meekness, patience, forgiveness, and above all, love. Think of it as your daily wardrobe." },
      { day: 5, label: "Journal", title: "Above all, love", passage: "1 Corinthians 13",
        meditation: "This is the greatest chapter ever written on love, so read it slowly. Replace 'love' with 'I' on one reading and with 'Jesus' on the next. Where do you need to grow?" },
      { day: 6, label: "Review", title: "Faith without works is dead", passage: "James 2:14-26",
        meditation: "James balances Paul: faith is more than mere assent, and real faith works. Where does your faith need to take a concrete shape this week?" },
      { day: 7, label: "Rest", title: "I have fought the good fight", passage: "2 Timothy 4:6-8",
        meditation: "Paul, at the end of his life, looks back without regret. The crown of righteousness awaits all who have loved Jesus' appearing. Rest in the hope of that day." },
    ],
    lesson: [
      "Most of the New Testament, twenty-one of its twenty-seven books, is made up of letters. They were written to churches in actual cities, about problems those churches were facing. The letters explain what the Gospels narrated. They take the news of Christ crucified and risen and unpack what it means for how the Church believes, lives, loves, suffers, and hopes. If the Gospels show us Christ, the letters show us Christ's people figuring out what to do with Him.",
      "Paul wrote thirteen of them. To the Romans, he lays out the gospel with theological care: all have sinned, all may be justified by faith in Christ, all are united with Him in His death and resurrection, all are indwelt by the Spirit, all who are in Christ have no condemnation, all will share in the redemption of creation, all are loved with a love nothing can sever (Rom 8:38-39). To the Corinthians, he addresses messy congregational issues with the same gospel, taking up divisions, sexual immorality, lawsuits, marriage, food sacrificed to idols, gifts of the Spirit, and the resurrection. The gospel touches everything.",
      "To the Galatians, he insists fiercely that no Christian must become a Jew first; Christ alone is the door. To the Ephesians, he hymns the cosmic scope of what God has done in Christ: every spiritual blessing, chosen before the foundation of the world, the dividing wall between Jew and Gentile broken, the Church the body of which Christ is the head. To the Philippians, he writes from prison full of joy, urging the same mind that was in Christ, who emptied Himself. To the Colossians, he places Christ above every power and principality. To the Thessalonians, he encourages a young church to endure suffering and live ready for Christ's return. To Timothy and Titus, he gives practical wisdom for shepherding the Church. To Philemon, he asks a slave-owner to receive his runaway slave as a brother, which was a quiet revolution.",
      "The other letters (Hebrews, James, the two by Peter, the three by John, and Jude) bring additional voices. Hebrews shows Christ as superior to every Old Testament figure and institution. James balances Paul's emphasis on faith with insistence that real faith works. Peter strengthens believers for suffering. John insists that love is non-negotiable: if you do not love your brother whom you have seen, you cannot love God whom you have not. Jude warns the Church against false teachers. Together they give a many-voiced witness to the same Jesus.",
      "The letters teach us how to be a church, so read them. They are not optional spiritual extras but the practical theology of the Body of Christ. Whatever question you have about Christian living, the letters have very probably addressed it already, sometimes more sharply than you would like.",
    ],
    witnesses: [
      { who: "Martin Luther", when: "AD 1546",
        quote: "Romans is the chief part of the New Testament and the purest gospel. It is worthy not only of every Christian's knowing it word for word, by heart, but of his occupying himself with it every day, as the daily bread of the soul.",
        source: "Preface to the Epistle to the Romans", sourceUrl: "https://www.ccel.org/ccel/luther/prefaceromans.html" },
      { who: "John Wesley", when: "AD 1738",
        quote: "While he was describing the change which God works in the heart through faith in Christ, I felt my heart strangely warmed.",
        source: "Journal entry, May 24, 1738 — reading Luther's preface to Romans" },
    ],
    reflection: [
      "Read Romans 8:1 again. Where do you still live as if you were under condemnation, when God has declared you free?",
      "Which letter of Paul has shaped you most? Which one have you avoided?",
      `How do Paul ('by grace through faith') and James ('${bible("James 2:26 | faith without deeds is dead ~")}') hold together in your life?`,
      "Where do the letters challenge a habit, an attitude, or a relationship you've been excusing?",
    ],
    discussion: [
      "Read Ephesians 2:1-10 together. Walk through the verbs: dead, alive, saved, created. What is God's role and what is ours?",
      "What does it look like for our church (or group) to live out 1 Corinthians 13 in concrete ways this week?",
      "Discuss the relationship between Paul (Romans 4) and James (James 2) on faith and works. Where have you misunderstood one or the other?",
      "Which letter would you most want to read together as a group over the next year? Why?",
    ],
    practice: "Read one full Pauline letter this week in one sitting (Galatians or Philippians are short, taking 30-40 minutes each). Don't stop to analyze; hear it as the original recipients did, as a letter from a pastor to a young church.",
    journalPrompt: "Write a letter back to Paul, James, Peter, or John. Tell them what their letter has meant in your life: where it still cuts, where it still comforts, and how it has shaped what you believe.",
    quiz: [
      { q: "How many books of the New Testament are letters?", options: ["12 of 27", "21 of 27", "All 27", "Only Paul's"], correctIndex: 1, why: "21 of 27, so most of the New Testament is pastoral correspondence." },
      { q: "How many letters did Paul write?", options: ["Seven", "Ten", "Thirteen", "Twenty"], correctIndex: 2, why: "Thirteen, from Romans through Philemon (Hebrews' authorship is disputed)." },
      { q: "What is the main theme of Romans?", options: ["Church discipline", "The gospel — all justified by faith in Christ", "Spiritual gifts", "End times"], correctIndex: 1, why: "Romans is Paul's most systematic exposition of the gospel." },
      { q: "What does Ephesians 2:8-10 teach about salvation?", options: ["By works", "By grace, through faith, for works", "Faith and works equally", "By baptism alone"], correctIndex: 1, why: "We are saved by grace through faith, and saved for good works prepared in advance." },
      { q: "Why does James insist that faith without works is dead?", options: ["Because works save us", "Because real faith inevitably produces a changed life", "Because Paul was wrong", "Because the Law still applies"], correctIndex: 1, why: "James and Paul are not opposed: real faith works." },
      { q: "What does Romans 8:1 declare?", options: ["No tribulation for believers", "No condemnation for those in Christ", "No suffering", "No more sin"], correctIndex: 1, why: "Perhaps the most freeing sentence in Paul." },
      { q: "What does Philippians 2 say Christ did?", options: ["Insisted on His divine rights", "Emptied Himself, taking the form of a servant", "Refused to die", "Returned immediately to the Father"], correctIndex: 1, why: "This hymn about Christ describes the mind that should be in us." },
      { q: "What is the great theme of 1 Corinthians 13?", options: ["Spiritual gifts", "Marriage", "Love", "Hope"], correctIndex: 2, why: "The greatest of these is love." },
    ],
  },

  /* ── WEEK 11 ──────────────────────────────────────────────── */
  {
    week: 11,
    title: "A New Heaven and a New Earth",
    tagline: "The Story ends with God restoring the world, not with our escape from it.",
    scripture: {
      ref: "Revelation 21:1-5",
      text:
        bible("Revelation 21:1-5 | Then I … things new"),
    },
    memoryVerse: {
      ref: "Revelation 21:5",
      text:
        bible("Revelation 21:5 | Behold, I … things new"),
    },
    readingMinutes: 28,
    days: [
      { day: 1, label: "Read", title: "Christ will return", passage: "1 Thessalonians 4:13-18",
        meditation: "Paul gives the hope of grieving believers: Jesus is coming back personally, visibly, bodily, and the dead will rise. Comfort one another with these words." },
      { day: 2, label: "Meditate", title: "Be ready", passage: "Matthew 25:1-13",
        meditation: "Five were wise and five were foolish, and the difference was preparation. Live today as if He returns tomorrow, and tomorrow as if He returns in fifty years. Both are pastoral wisdom." },
      { day: 3, label: "Pray", title: "Creation set free", passage: "Romans 8:18-25",
        meditation: "The whole creation groans, waiting for the revealing of God's children. Pray for a world groaning around you, and for the day when its groaning becomes praise." },
      { day: 4, label: "Apply", title: "Live ready", passage: "2 Peter 3:8-14",
        meditation: "Since all this is going to be dissolved, what manner of life ought you to live? Peter's answer is a holy, blameless, and peaceful life that hastens His coming, so live ready." },
      { day: 5, label: "Journal", title: "Behold the Lamb on the throne", passage: "Revelation 5:6-14",
        meditation: "In John's vision the centre of heaven is a slain Lamb, alive. Every nation, tribe, and language sings to Him. Write today about what you most want to be doing in that scene." },
      { day: 6, label: "Review", title: "The marriage supper", passage: "Revelation 19:6-9",
        meditation: "The story does not end in a courtroom but at a wedding feast, where the Bride and the Lamb are ready and the table is set. You are invited." },
      { day: 7, label: "Rest", title: "Come, Lord Jesus", passage: "Revelation 22:1-21",
        meditation: "The Bible ends with the river of life and the tree of life, with no curse and no night, and finally with a prayer: 'Come, Lord Jesus.' Pray it today and mean it." },
    ],
    lesson: [
      "Where is the Story going? Many believers, when asked, will say 'heaven.' That is half right. The Bible's hope is not that we will escape this world and float forever in a disembodied cloud, but that God will restore this world, making a new heaven and a new earth, and dwell among us forever. Salvation is restoration rather than subtraction. The garden of Genesis 2 becomes the garden-city of Revelation 22, and the same God walks among His people. The Story ends where it began, only more so.",
      "Jesus Himself will return, and the New Testament is emphatic and unembarrassed about this. He came once humbly in a stable; He will come again in power and great glory (Matt 24:30; Acts 1:11; 1 Thess 4:13-18; Rev 1:7). At His coming, the dead in Christ will be raised, the living will be changed, every knee will bow, and judgment will at last set right what is wrong. The resurrection of Jesus is the firstfruits; our resurrection is the full harvest.",
      "Christians differ on the details of the return: timing, sequence, the millennium, the tribulation, and who is raptured and when. These debates are real and deserve careful study, but they are not the central thing. What matters most is that He is coming, that He will set everything right, and that He calls His people to live ready in the meantime: holy, expectant, generous, and evangelistic, refusing to give the world's idols their last word.",
      "Revelation is the great climax. Read past the difficult symbolism and you will find a Lamb who was slain and is alive, ruling everything. Read past the warnings of judgment and you will find a song that every nation and tribe and language sings together. Read past the cosmic battle and you will find a wedding, the marriage supper of the Lamb. The book ends with a river, a tree of life, no curse, no night, no death, and God's face seen clearly. Heaven is not an escape from this world; it is this world made what it was always meant to be, with God in the middle, forever.",
      `The Bible's last word to the believer is not a doctrine but a prayer: '${bible("Revelation 22:20 | Come, Lord Jesus ~")}' (Rev 22:20). The Story that began with God speaking light into being ends with His people speaking longing into the air. Between those two speeches you live your one short life, so make it count.`,
    ],
    witnesses: [
      { who: "N.T. Wright", when: "AD 2008",
        quote: "Heaven is important, but it's not the end of the world. The end is the new heavens and new earth, where God's people live in resurrected bodies in God's renewed creation.",
        source: "Surprised by Hope" },
      { who: "Charles Wesley", when: "AD 1758",
        quote: "Lo! He comes with clouds descending, once for favored sinners slain… every eye shall now behold Him, robed in dreadful majesty… come, Lord, come!",
        source: "Hymn: Lo, He Comes with Clouds Descending" },
    ],
    crosswalk: [
      { catechism: "Heidelberg", refs: "Lord's Day 22 (Q57-58) — the resurrection and life everlasting" },
      { catechism: "Westminster Shorter", refs: "Q37-38 — the believer's state in glory" },
    ],
    reflection: [
      "How does the biblical hope of a new heaven and new earth differ from the popular picture of 'going to heaven'?",
      "If Jesus returned tomorrow, what about your life would you want to be different today?",
      "Where in your life are you 'groaning' with creation, waiting for redemption?",
      "What does it look like to live as someone who has read the last page of the Story?",
    ],
    discussion: [
      "Read Revelation 21:1-5 aloud. What strikes you about how the Story ends?",
      "Discuss the three millennial views (premillennial, amillennial, postmillennial). Where do you land, and why? Can you respect the others as faithful Christians?",
      "How does the hope of Christ's return shape (or fail to shape) your weekly life?",
      "Read 2 Peter 3:11-14 together. What 'manner of life' is the right response to the coming new creation?",
    ],
    practice: `End each day this week by praying, and meaning, the last prayer of the Bible: '${bible("Revelation 22:20 | Amen. Come, Lord Jesus")}'`,
    journalPrompt: "Write a letter to yourself fifty years from now (or, if you are old, to your great-grandchildren). What do you want them to know about how the Story ends, and how that hope shaped you?",
    quiz: [
      { q: "Where does the biblical Story finally end?", options: ["In a disembodied heaven", "In a new heaven and a new earth", "In a return to Eden", "In annihilation"], correctIndex: 1, why: "Rev 21-22 — God restores creation rather than abandoning it." },
      { q: "What is the central thing about Christ's return that all Christians affirm?", options: ["The exact timing", "The millennial position", "That He is personally, visibly returning to make all things right", "That every prophecy is decoded"], correctIndex: 2, why: "The fact of the return, rather than the details, is the core New Testament hope." },
      { q: "What is the relationship between the Christian's resurrection and Christ's?", options: ["Unrelated", "Christ's is the firstfruits; ours is the full harvest", "Ours comes first", "Only Christ rises"], correctIndex: 1, why: "1 Cor 15:20-23 — His resurrection is the pattern and pledge of ours." },
      { q: "Romans 8 says what about creation?", options: ["It will be destroyed", "It is irrelevant", "It groans, waiting for redemption with us", "It is purely spiritual"], correctIndex: 2, why: "Salvation includes the renewal of the physical creation." },
      { q: "What is at the centre of John's vision of heaven (Rev 5)?", options: ["An angel choir", "A Lamb who was slain, alive", "An empty throne", "A scroll only"], correctIndex: 1, why: "The Lamb at the centre is the crucified, risen, and reigning Christ." },
      { q: "How does the Bible end?", options: ["With a long sermon", "With a curse on the wicked", "With a prayer: 'Come, Lord Jesus'", "With a benediction only"], correctIndex: 2, why: "Rev 22:20 — the longing of the Bride for the Bridegroom." },
      { q: "What proper response to the new creation does 2 Peter 3 urge?", options: ["Withdraw from the world", "Live holy, blameless, peaceful lives that hasten His coming", "Predict the date", "Build a bunker"], correctIndex: 1, why: "Eschatology shapes ethics, so live ready." },
      { q: "Which is NOT one of the historic Christian views of the millennium?", options: ["Premillennial", "Amillennial", "Postmillennial", "Anti-millennial"], correctIndex: 3, why: "Faithful Christians hold all three: premil, amil, and postmil." },
    ],
  },

  /* ── WEEK 12 ──────────────────────────────────────────────── */
  {
    week: 12,
    title: "Living in Chapter Five",
    tagline: "Where the Story has placed you, and what to do with the time you've been given.",
    scripture: {
      ref: "Acts 13:36",
      text:
        bible("Acts 13:36"),
    },
    memoryVerse: {
      ref: "Ephesians 5:15-16",
      text:
        bible("Ephesians 5:15-16"),
    },
    readingMinutes: 28,
    days: [
      { day: 1, label: "Read", title: "Your generation", passage: "Acts 13:32-39",
        meditation: "David served God's purpose in his generation and then died, and the same will be true of you. The question is not how long you live but whom you serve while you do." },
      { day: 2, label: "Meditate", title: "Number your days", passage: "Psalm 90:1-12",
        meditation: "Teach us to number our days, that we may get a heart of wisdom. Today, write down how many days you have probably been given so far, and sit with that number for a while." },
      { day: 3, label: "Pray", title: "I have finished the race", passage: "2 Timothy 4:6-8",
        meditation: "Here is Paul at the end of his life, saying without bragging, 'I have finished.' Pray today for the grace to be able to say that someday." },
      { day: 4, label: "Apply", title: "Go and make disciples", passage: "Matthew 28:16-20",
        meditation: "The risen Christ's final word to His people: go, make disciples, baptize, teach. Two thousand years later, the assignment has not been rescinded. Who are you making a disciple this season?" },
      { day: 5, label: "Journal", title: "Living between the times", passage: "1 Corinthians 7:29-31",
        meditation: "Paul reminds us that we live between the ages, when the kingdom has come and is still coming. Write today about what it looks like to live as a citizen of the world to come, in this world." },
      { day: 6, label: "Review", title: "He must increase", passage: "John 3:22-30",
        meditation: "John the Baptist's posture in the Story: He must increase, I must decrease. Make this your posture for the next chapter of your life." },
      { day: 7, label: "Rest", title: "Even so, come", passage: "Revelation 22:6-21",
        meditation: "Read the last verses of the Bible. The Spirit and the Bride say, 'Come.' Let your last word today be that prayer." },
    ],
    lesson: [
      "The Story has six great acts: Creation, Fall, Israel, Christ, the Church, and the New Creation. You and I are living in act five, between the resurrection of Christ and His return. This is the Church age, the age of the Spirit and of mission. Jesus inaugurated the kingdom, so it has come, but it has not yet come fully; it awaits its consummation when He returns. Theologians call this 'the already and the not yet.' We live in both. We are redeemed but still groaning, forgiven but still being sanctified, and Spirit-filled but still tempted. We are citizens of heaven, yet we are stewarding a world that is dying and being renewed at the same time.",
      "What do you do with the chapter you've been given? Three things come into focus when you see the whole Story.",
      `First, know whose Story it is. It is His Story, not yours, and Christ is its protagonist, not you. Your job is not to write a great narrative arc of self-actualization but to play the part you have been given (faithfully, gladly, secretly if need be) for the glory of the One who is the real subject. David '${bible("Acts 13:36 | served God’s purpose in his own generation")}' (Acts 13:36). That is the whole assignment: not to be remembered, but to serve the purpose.`,
      "Second, live with both feet in the Story. The world will offer you a thousand other stories: nationalism, consumerism, sexual self-discovery, social activism, personal brand-building, family idolatry. Each story will try to claim ultimate ground, but you know the real Story, so live in it. Marry, work, suffer, give, vote, parent, fast, pray, evangelize, and rest, all as someone who knows where the universe is going. This makes a Christian neither escapist nor utopian; it makes them strangely free.",
      "Third, hand it on, because the Story does not end with you. The same Spirit who fell on the disciples at Pentecost has fallen on you, and the same commission stands (Matt 28:18-20): make disciples. Teach the Story to the children at your dinner table, the neighbour over the fence, the colleague at the next desk, the stranger you sit beside on the bus. Two thousand years of believers stand behind you, having handed the Story to you at great cost, so hand it on. When your chapter ends, the Story will go on without you until the King returns and the Story is consummated. Until then, live well, walk humbly, love mercy, and do justice. Come, Lord Jesus.",
    ],
    witnesses: [
      { who: "John Newton", when: "AD 1779",
        quote: "I am not what I ought to be, I am not what I want to be, I am not what I hope to be in another world; but still I am not what I once was, and by the grace of God I am what I am.",
        source: "Letters" },
      { who: "Dietrich Bonhoeffer", when: "AD 1944",
        quote: "It is not some religious act which makes a Christian what he is, but participation in the suffering of God in the life of the world.",
        source: "Letters and Papers from Prison" },
    ],
    crosswalk: [
      { catechism: "Heidelberg", refs: "Lord's Day 47-49 (Q122-124) — the kingdom prayers" },
      { catechism: "Westminster Shorter", refs: "Q102-107 — the Lord's Prayer" },
    ],
    reflection: [
      "If you saw your life as one chapter in a much larger Story, what would change about how you spent today?",
      "What competing 'story' (nationalism, success, family, romance, activism) tries hardest to claim ultimate ground in your life?",
      "Who in your life are you discipling, even informally? If no one, who could you start with?",
      "What does it look like to play your part 'faithfully, gladly, secretly if need be' in this chapter?",
    ],
    discussion: [
      "Read Acts 13:36 together. What does it mean to serve the purpose of God in your own generation?",
      "Discuss the 'already and not yet' tension. Where do you feel it most in your daily life?",
      "Each share one rival 'story' you are most tempted by. Pray for one another about it.",
      "Who is one specific person each member of the group could begin to disciple in this next season?",
    ],
    practice: "Choose one person, such as a child, a younger believer, or a curious friend, and commit to walking through the next season with them in some concrete way: a monthly coffee, a weekly call, reading a book together, or praying through this course's twelve memory verses together. Begin this week.",
    journalPrompt: "Write what you would want to be said about you, if you were to die at the end of this year. Then ask: am I living that life? If not, what one thing changes tomorrow?",
    quiz: [
      { q: "What act of the Story are we living in?", options: ["Act 1 — Creation", "Act 3 — Israel", "Act 5 — Church / between resurrection and return", "Act 6 — New Creation"], correctIndex: 2, why: "We live in the age of the Spirit, between Christ's first and second comings." },
      { q: "What is the 'already and not yet' tension?", options: ["Christians can't decide what to believe", "The kingdom has come but has not yet come fully", "An optional theological idea", "Only relevant to academics"], correctIndex: 1, why: "The kingdom is inaugurated but not consummated, which is the central shape of Christian existence now." },
      { q: "Whose Story is it, finally?", options: ["Mine", "The Church's", "God's", "The world's"], correctIndex: 2, why: "Christ is the protagonist. We play parts in His Story." },
      { q: "What did David do, according to Acts 13:36?", options: ["Built the temple", "Served the purpose of God in his own generation", "Wrote all the Psalms", "Lived forever"], correctIndex: 1, why: "That is the whole assignment for any believer: serve God's purpose in your own generation." },
      { q: "What is the 'Great Commission' (Matt 28:18-20)?", options: ["Go and serve the poor", "Go and make disciples of all nations, baptizing and teaching", "Go and write Christian books", "Go and pray for the world"], correctIndex: 1, why: "Christ's standing orders for the Church until He returns." },
      { q: "What does Psalm 90 ask God to teach us?", options: ["How to gain wealth", "How to number our days", "How to predict the future", "How to escape death"], correctIndex: 1, why: "Wisdom comes from honestly numbering our days." },
      { q: "What is John the Baptist's posture in the Story (John 3)?", options: ["I will increase", "He must increase, I must decrease", "We must increase together", "Only I must decrease"], correctIndex: 1, why: "'He must increase' is the right posture for any believer in any chapter." },
      { q: "How does the Bible end?", options: ["With a sermon", "With a list of names", "With the prayer 'Come, Lord Jesus'", "With a benediction only"], correctIndex: 2, why: "The Story ends with the Bride longing for the Bridegroom." },
    ],
  },
];
