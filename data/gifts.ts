// ─── Spiritual Gifts ──────────────────────────────────────────
// Scripture lists spiritual gifts in four main places: Romans 12:6-8,
// 1 Corinthians 12:7-11, 28-30, Ephesians 4:11-13, and 1 Peter 4:10-11.
// This is not a personality test — it is a discernment tool. Gifts are
// confirmed by the church and the fruit of their use, not by self-report.

import type { GiftId } from "@/lib/profile";

export type Gift = {
  id: GiftId;
  name: string;
  scripture: string[]; // refs
  short: string;
  long: string;
  caution: string;
  served: string;      // how it serves the body
};

export const gifts: Gift[] = [
  {
    id: "prophecy",
    name: "Prophecy",
    scripture: ["Romans 12:6", "1 Corinthians 12:10", "1 Corinthians 14:1-5"],
    short: "Speaking God's truth into the present moment to comfort, build up, and convict.",
    long:
      "A prophet sees what others miss and speaks the Word of God plainly into the present. This is not new revelation but the living application of Scripture, which pierces a heart, exposes a lie, or calls a people back to the Lord. Prophecy is always tested against the Word (1 Cor 14:29).",
    caution:
      "Most error in the church comes from un-tested prophetic words. Cultivate humility, submit to Scripture, and welcome being weighed by mature believers.",
    served: "Calls the church to truth and to repentance.",
  },
  {
    id: "serving",
    name: "Serving",
    scripture: ["Romans 12:7", "1 Peter 4:11"],
    short: "Seeing practical needs and meeting them without being asked.",
    long:
      "These are the hands of the body, the people who arrive early, stay late, clean up afterward, and fix what is broken. They make the work of others possible and rarely want the platform.",
    caution: "Watch for resentment when service goes unnoticed. Serve to the Lord, not to people (Col 3:23).",
    served: "Lets every other gift in the body function freely.",
  },
  {
    id: "teaching",
    name: "Teaching",
    scripture: ["Romans 12:7", "1 Corinthians 12:28", "Ephesians 4:11"],
    short: "Making the truth of God clear, accurate, and life-giving to others.",
    long:
      "The teacher loves the Word, studies it carefully, and has the ability to make hard things plain. James warns that not many should teach, because teachers will be judged more strictly (James 3:1), yet without this gift the body starves.",
    caution: "Don't mistake information for transformation. Teach with prayer, and teach for obedience, not only for knowledge.",
    served: "Grounds the body in truth so the saints are not blown around by every wind of doctrine.",
  },
  {
    id: "exhortation",
    name: "Exhortation / Encouragement",
    scripture: ["Romans 12:8"],
    short: "Coming alongside believers to strengthen, console, and urge them on.",
    long:
      "Barnabas, the 'son of encouragement,' had this gift (Acts 4:36). Exhorters notice the one who is wavering, grieving, or ready to quit, and they speak the right word at the right time. Their words reach people in a way teaching alone cannot.",
    caution: "Encouragement without truth becomes flattery, so hold on to both the Word and the person.",
    served: "Keeps the weary on their feet until the morning.",
  },
  {
    id: "giving",
    name: "Giving",
    scripture: ["Romans 12:8"],
    short: "Joyfully supporting the work of the Kingdom with material wealth.",
    long:
      "Some Christians have a particular grace to give. They make money to give it, they hear of needs and respond before being asked, and they would rather see ten people fed than buy a second of anything. They give in secret (Matt 6:3).",
    caution: "Watch for pride in your generosity and for any wish to control those you give to. Give, and then let go.",
    served: "Fuels every other ministry of the body.",
  },
  {
    id: "leadership",
    name: "Leadership",
    scripture: ["Romans 12:8", "1 Corinthians 12:28"],
    short: "Casting vision, organizing people, and shepherding them toward what God is doing.",
    long:
      "Leaders see where the body needs to go, gather the right people around the work, and bear the cost of being out front. They become greatest in the kingdom by being least, and first by being last (Mark 10:43-44).",
    caution: "Power corrupts, so lead from the towel and basin (John 13) and surround yourself with people who will tell you the truth.",
    served: "Aligns the body to walk in the same direction.",
  },
  {
    id: "mercy",
    name: "Mercy",
    scripture: ["Romans 12:8"],
    short: "Feeling for the suffering and moving toward them, not away.",
    long:
      "The merciful person grieves with the grieving, sits with the dying, befriends the prisoner, and listens to the depressed. They have a stomach for pain and see the person beneath the wound.",
    caution: "Mercy without boundaries empties the giver. Even Jesus withdrew, so make time to rest or you will not be able to continue.",
    served: "Embodies the heart of Christ in the body's tenderness toward the broken.",
  },
  {
    id: "wisdom",
    name: "Word of wisdom",
    scripture: ["1 Corinthians 12:8"],
    short: "Speaking God's wisdom into a specific situation in a way that brings clarity.",
    long:
      "This is Spirit-given counsel rather than native cleverness. After others have argued, the person with this gift says the sentence that resolves it. James 1:5 promises wisdom to all who ask, and some receive it as a particular gift to give to others.",
    caution: "Distinguish your opinion from the Lord's. Speak only what He gives.",
    served: "Helps the body know what to do next.",
  },
  {
    id: "knowledge",
    name: "Word of knowledge",
    scripture: ["1 Corinthians 12:8"],
    short: "Sudden Spirit-given knowing of something you could not have known on your own.",
    long:
      "This is insight that comes from the Spirit rather than from deduction, about a person, a circumstance, or a hidden sin or wound. It is confirmed when it is shared in love and met with recognition, and it is always submitted to Scripture and the Body.",
    caution: "This gift is easy to fake and easy to misuse. If you are unsure, ask the Lord, and if you share it, share humbly and let it be weighed.",
    served: "Cuts through pretense and opens hearts to the real ministry of Christ.",
  },
  {
    id: "faith",
    name: "Faith",
    scripture: ["1 Corinthians 12:9"],
    short: "Believing God for what most cannot, such as healing, provision, or breakthrough.",
    long:
      "This is distinct from the saving faith common to every believer. It is a Spirit-given confidence for a specific situation, like Hudson Taylor's for China or George Müller's for orphans. They take risks on God and watch Him come through.",
    caution: "Don't impose your faith on others' suffering. Some pray and are not yet healed.",
    served: "Pulls the body forward into what only God can do.",
  },
  {
    id: "healing",
    name: "Gifts of healings",
    scripture: ["1 Corinthians 12:9, 28"],
    short: "Being a channel through which God brings physical, emotional, or spiritual healing.",
    long:
      "The Greek is plural, 'gifts of healings,' which suggests different healings for different situations. The gift is not the healer, because God is the one who heals. The gift is the prayer that meets the need.",
    caution: "Never tell a sufferer that they have not been healed because they lack faith. Some of this remains a mystery.",
    served: "Demonstrates that Christ is risen and at work today.",
  },
  {
    id: "miracles",
    name: "Working of miracles",
    scripture: ["1 Corinthians 12:10, 28"],
    short: "Being used by God in events that exceed natural explanation.",
    long:
      "From the early church through today, the global church has stories of provision, deliverance, and divine intervention that cannot be explained any other way. These accompany the spread of the Gospel, especially where it is new.",
    caution: "Signs serve the message and do not replace it, so beware of becoming someone who chases miracles.",
    served: "Confirms the message of the Gospel where it has not yet taken root.",
  },
  {
    id: "discernment",
    name: "Discernment of spirits",
    scripture: ["1 Corinthians 12:10", "1 John 4:1"],
    short: "Knowing what is from God, what is from the flesh, and what is from the enemy.",
    long:
      "The believer with this gift can sense when something is off, whether a teaching, a presence, or a movement, even when others cannot say why. They keep the church from drinking poison.",
    caution: "Discernment without love becomes cynicism. Be a watchman rather than a prosecutor.",
    served: "Protects the body from deception.",
  },
  {
    id: "tongues",
    name: "Tongues",
    scripture: ["1 Corinthians 12:10, 28-30", "1 Corinthians 14"],
    short: "Spirit-given prayer language, in known or unknown tongues.",
    long:
      "At Pentecost, the Spirit fell and the disciples spoke languages they had not learned (Acts 2). Paul also describes a personal prayer language (1 Cor 14:14-15). Traditions differ on whether and how this continues; all should receive what God gives without disputing.",
    caution: "Public use without interpretation is unedifying (1 Cor 14:27-28). Private prayer in tongues is for personal edification.",
    served: "Builds up the believer who prays, and declares God's works to outsiders.",
  },
  {
    id: "interpretation",
    name: "Interpretation of tongues",
    scripture: ["1 Corinthians 12:10, 30", "1 Corinthians 14:13"],
    short: "Translating Spirit-given speech so the body can understand and be edified.",
    long:
      "This gift complements the gift of tongues in corporate gatherings. Without interpretation, the body cannot say 'amen' (1 Cor 14:16), and this gift is its servant.",
    caution: "Test the interpretation: does it edify, and does it agree with Scripture?",
    served: "Lets the body hear and receive what the Spirit is saying.",
  },
  {
    id: "apostleship",
    name: "Apostolic gifting",
    scripture: ["1 Corinthians 12:28", "Ephesians 4:11"],
    short: "Pioneering Gospel work where the church does not yet exist.",
    long:
      "The Twelve hold a unique, foundational role (Eph 2:20), but the apostolic function continues in those who go where Christ is not yet named (Rom 15:20), plant new churches, and steward movements.",
    caution: "An apostle is sent, so do not appoint yourself. Confirmation comes from the Body and from the fruit.",
    served: "Extends the kingdom into new ground.",
  },
  {
    id: "evangelism",
    name: "Evangelism",
    scripture: ["Ephesians 4:11", "2 Timothy 4:5"],
    short: "Sharing the Gospel with people who do not yet know Jesus and seeing them come to Him.",
    long:
      "Every Christian is a witness, but the evangelist has a particular grace to articulate the Gospel, find open hearts, and go where unbelievers are. They are not afraid of the conversation.",
    caution: "Methods become idols, so stay close to the Gospel itself and pray for the people, not just for their decisions.",
    served: "Brings new sheep into the fold.",
  },
  {
    id: "shepherding",
    name: "Shepherding / Pastor",
    scripture: ["Ephesians 4:11", "1 Peter 5:2"],
    short: "The long work of care: knowing the sheep, feeding them, and guarding them.",
    long:
      "The shepherd knows the name and story of each one. They do more than preach; they walk with people. They bandage wounds, bring back wanderers, and bear the burden of the whole flock, and most of this work is hidden and costly.",
    caution: "Don't let the people become your idol, and don't let yourself become theirs.",
    served: "Keeps the body whole and growing in Christ.",
  },
  {
    id: "hospitality",
    name: "Hospitality",
    scripture: ["Romans 12:13", "1 Peter 4:9"],
    short: "Opening home, table, and life to strangers as well as friends.",
    long:
      "The Greek word is philoxenia, love of the stranger. The hospitable Christian makes their home a doorway into the kingdom, and the early church grew around tables (Acts 2:46).",
    caution: "Hospitality is not the same as entertaining. It is about welcome, and it does not need to be perfect.",
    served: "Embodies the welcome of God to a hostile world.",
  },
  {
    id: "administration",
    name: "Administration",
    scripture: ["1 Corinthians 12:28"],
    short: "Bringing order to ministry so the work of God can run.",
    long:
      "The word comes from the Greek kybernesis, 'steering a ship.' These believers can take a complex effort and make it run. They schedule, plan, budget, and coordinate, which frees others to do the parts only they can do.",
    caution: "Order serves mission, not the other way around. Don't strangle the work with policy.",
    served: "Makes large, complex ministry possible.",
  },
];

// Each gift gets several statements. Score 0..4 (Disagree → Agree).
// Each statement is tagged with the gift it points to. Final score per gift
// is the sum of its statement scores.

export type Statement = { id: string; text: string; gift: GiftId };

export const statements: Statement[] = [
  // prophecy
  { id: "p1", text: "When I read Scripture, I often see direct application to the moment my church or friend is in.", gift: "prophecy" },
  { id: "p2", text: "I am willing to say uncomfortable, scriptural truth when I believe it is needed.", gift: "prophecy" },
  // serving
  { id: "s1", text: "I notice practical needs (set-up, clean-up, fixing things) and quietly meet them.", gift: "serving" },
  { id: "s2", text: "I am more energized doing hands-on work than being in front of people.", gift: "serving" },
  // teaching
  { id: "t1", text: "I love studying Scripture in depth and helping others understand it.", gift: "teaching" },
  { id: "t2", text: "People say my explanations of biblical concepts are clear and helpful.", gift: "teaching" },
  // exhortation
  { id: "ex1", text: "I find the right word for someone who is discouraged and watch them be lifted.", gift: "exhortation" },
  { id: "ex2", text: "Friends often come to me when they are about to give up on something.", gift: "exhortation" },
  // giving
  { id: "g1", text: "When I hear of a need, my first instinct is to give money or goods.", gift: "giving" },
  { id: "g2", text: "I feel joy rather than loss when I give generously.", gift: "giving" },
  // leadership
  { id: "l1", text: "When a group is unclear about direction, people often look to me.", gift: "leadership" },
  { id: "l2", text: "I can see a vision and bring people together to pursue it.", gift: "leadership" },
  // mercy
  { id: "m1", text: "I sit easily with people in deep grief, pain, or suffering.", gift: "mercy" },
  { id: "m2", text: "Stories of injustice and suffering move me to action, not just emotion.", gift: "mercy" },
  // wisdom
  { id: "w1", text: "In confusing or conflicted situations, I often see the wise path forward.", gift: "wisdom" },
  { id: "w2", text: "People come to me for counsel on difficult decisions.", gift: "wisdom" },
  // knowledge
  { id: "k1", text: "I sometimes know things about a person or situation I could not have learned naturally.", gift: "knowledge" },
  { id: "k2", text: "I have insights from the Lord that, when shared in love, prove accurate.", gift: "knowledge" },
  // faith
  { id: "f1", text: "I believe God for outcomes others find unrealistic.", gift: "faith" },
  { id: "f2", text: "I have seen God answer specific, bold prayers I prayed in confidence.", gift: "faith" },
  // healing
  { id: "h1", text: "When I pray for the sick, I have seen God bring physical, emotional, or spiritual healing.", gift: "healing" },
  { id: "h2", text: "I feel drawn to pray with the sick and suffering, with hope.", gift: "healing" },
  // miracles
  { id: "mi1", text: "I have witnessed God do unmistakably supernatural things through my prayers.", gift: "miracles" },
  { id: "mi2", text: "I have a faith for divine intervention, not just for ordinary providence.", gift: "miracles" },
  // discernment
  { id: "d1", text: "I can often sense when something is spiritually off, even before I can explain why.", gift: "discernment" },
  { id: "d2", text: "I am quick to detect false teaching or counterfeit spiritual practice.", gift: "discernment" },
  // tongues
  { id: "to1", text: "I pray in a Spirit-given language privately or in gathered worship.", gift: "tongues" },
  { id: "to2", text: "I have experienced edification through praying in tongues.", gift: "tongues" },
  // interpretation
  { id: "in1", text: "When tongues are spoken aloud in worship, I am sometimes given the interpretation.", gift: "interpretation" },
  { id: "in2", text: "I have helped a congregation understand what was being said in the Spirit.", gift: "interpretation" },
  // apostleship
  { id: "ap1", text: "I am drawn to take the Gospel into places where the church does not exist.", gift: "apostleship" },
  { id: "ap2", text: "I have started or want to start new Gospel communities.", gift: "apostleship" },
  // evangelism
  { id: "ev1", text: "I find it natural to talk about Jesus with people who don't yet know Him.", gift: "evangelism" },
  { id: "ev2", text: "I have seen people come to faith in Jesus through my witness.", gift: "evangelism" },
  // shepherding
  { id: "sh1", text: "I know and remember the personal stories of those in my church community.", gift: "shepherding" },
  { id: "sh2", text: "I instinctively check in on people who are drifting or in difficulty.", gift: "shepherding" },
  // hospitality
  { id: "ho1", text: "I love opening my home to strangers as well as friends, even when it isn't perfect.", gift: "hospitality" },
  { id: "ho2", text: "Strangers often feel welcomed and at ease at my table.", gift: "hospitality" },
  // administration
  { id: "ad1", text: "I can take a messy, ambitious project and organize it into something that runs.", gift: "administration" },
  { id: "ad2", text: "I love planning, scheduling, and coordinating ministry logistics.", gift: "administration" },
];

export const giftsIntro = {
  title: "Discerning your gifts",
  body: [
    "Spiritual gifts are not personality traits, and this is not a personality test. The Spirit gives them as He wills (1 Corinthians 12:11), for the building up of the body, not for self-image.",
    "Rate each of the forty short statements honestly. Your top three give you a place to begin praying, not a final verdict. The confirmation that counts comes through prayer, through mature believers, and through the fruit of using the gift in your local church.",
    "Whatever your gifts, love is the more excellent way (1 Corinthians 13), and without love every gift is noise.",
  ],
};
