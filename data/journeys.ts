/* Journeys of the Bible, stop by stop. `at` is a place's address in data/bibles/study/places-of
   (tests/atlas.test.ts holds every one to it); `ref` is where the stop is told. */

export type Stop = { at?: string; x?: [number, number]; name?: string; did: string; ref: string };
export type Journey = { id: string; title: string; who: string; glass: string; note?: string; stops: Stop[] };

const s = (at: string, did: string, ref: string, name?: string): Stop => ({ at, did, ref, name });

export const JOURNEYS: Journey[] = [
  { id: "abraham", title: "Abraham leaves home", who: "Genesis 11 to 23", glass: "stars", stops: [
    s("ur", "The family sets out", "Genesis 11:31"), s("haran", "They stop, and his father dies", "Genesis 11:32"), s("shechem", "The land is promised, and he builds an altar", "Genesis 12:6"), s("bethel", "He pitches his tent and calls on the LORD", "Genesis 12:8"),
    s("egypt", "Famine drives them south", "Genesis 12:10"), s("hebron", "He settles by the oaks of Mamre", "Genesis 13:18"), s("dan", "He goes after the men who took Lot", "Genesis 14:14"), s("gerar", "Sarah is taken, and given back", "Genesis 20:1"),
    s("moriah", "God provides the ram", "Genesis 22:2"), s("machpelah", "He buys a field, and buries Sarah", "Genesis 23:19"),
  ] },
  { id: "exodus", title: "Out of Egypt", who: "Exodus to Joshua", glass: "red-sea", note: "The road through the desert is much argued over. This follows the traditional southern way.", stops: [
    s("rameses", "They leave in the night", "Exodus 12:37"), s("succoth-2", "The first camp", "Exodus 12:37", "Succoth"), s("etham", "The cloud and the fire go before them", "Exodus 13:20"), s("pi-hahiroth", "The sea before them, Pharaoh behind", "Exodus 14:2"),
    s("marah", "Bitter water made sweet", "Exodus 15:23"), s("elim", "Twelve springs and seventy palms", "Exodus 15:27"), s("rephidim", "Water from the rock", "Exodus 17:6"), s("wilderness-of-sinai", "The covenant and the Ten Commandments", "Exodus 19:1", "Sinai"),
    s("kibroth-hattaavah", "They crave meat", "Numbers 11:34"), s("hazeroth", "Miriam speaks against Moses", "Numbers 12:1"), s("kadesh-barnea", "The spies come back, and the people will not go in", "Numbers 13:26"), s("mount-hor", "Aaron dies", "Numbers 20:28"),
    s("shittim", "Two spies cross the river", "Joshua 2:1"), s("mount-nebo", "Moses sees the land, and dies", "Deuteronomy 34:5"), s("gilgal", "Twelve stones from the river", "Joshua 4:20"), s("jericho", "The walls fall", "Joshua 6:20"),
  ] },
  { id: "ruth", title: "Ruth goes with Naomi", who: "The book of Ruth", glass: "wheat", stops: [
    s("bethlehem", "Famine empties the house of bread", "Ruth 1:1"), s("moab", "Three graves, and two widows on the road", "Ruth 1:4"), s("bethlehem", "They arrive as the barley harvest begins", "Ruth 1:22"),
  ] },
  { id: "ark", title: "The ark on the move", who: "Joshua to 2 Samuel", glass: "ark", stops: [
    s("gilgal", "Carried over the Jordan", "Joshua 4:18"), s("shiloh", "The tent is set up", "Joshua 18:1"), s("ebenezer", "Taken into battle, and lost", "1 Samuel 4:1"), s("ashdod", "Dagon falls on his face", "1 Samuel 5:3"), s("gath", "Sent away", "1 Samuel 5:8"),
    s("ekron", "Sent away again", "1 Samuel 5:10"), s("beth-shemesh", "Two cows bring it home", "1 Samuel 6:12"), s("kiriath-jearim", "It stays twenty years", "1 Samuel 7:2"), s("city-of-david", "David dances before the LORD", "2 Samuel 6:14"),
  ] },
  { id: "david", title: "David on the run", who: "1 and 2 Samuel", glass: "sling", stops: [
    s("bethlehem", "Samuel anoints the youngest", "1 Samuel 16:13"), s("ramah", "He flees to Samuel", "1 Samuel 19:18"), s("nob", "The holy bread, and Goliath’s sword", "1 Samuel 21:1"), s("gath", "He plays the madman", "1 Samuel 21:13"), s("adullam", "Four hundred gather in a cave", "1 Samuel 22:2"),
    s("keilah", "He saves a town that would hand him over", "1 Samuel 23:5"), s("ziph", "Jonathan strengthens his hand in God", "1 Samuel 23:16"), s("wilderness-of-maon", "Saul on one side of the hill, David on the other", "1 Samuel 23:26", "Maon"), s("en-gedi", "He cuts the robe and spares the king", "1 Samuel 24:4"),
    s("ziklag", "A town of his own, burned", "1 Samuel 30:1"), s("hebron", "King of Judah", "2 Samuel 2:4"), s("jerusalem", "He takes the city and makes it his own", "2 Samuel 5:7"),
  ] },
  { id: "elijah", title: "Elijah, from drought to fire to whirlwind", who: "1 and 2 Kings", glass: "chariot", stops: [
    s("cherith", "Ravens bring bread", "1 Kings 17:6"), s("zarephath", "The flour does not run out", "1 Kings 17:16"), s("mount-carmel", "Fire falls", "1 Kings 18:38"), s("jezreel", "He outruns the king", "1 Kings 18:46"), s("beersheba", "He asks to die, and an angel cooks for him", "1 Kings 19:5"),
    s("mount-horeb", "Not in the wind, the earthquake or the fire", "1 Kings 19:12"), s("jericho", "Fifty prophets watch from far off", "2 Kings 2:7"), s("jordan", "The chariot of fire", "2 Kings 2:11"),
  ] },
  { id: "jonah", title: "Jonah, the long way round", who: "The book of Jonah", glass: "great-fish", stops: [
    s("gath-hepher", "His home town", "2 Kings 14:25"), s("joppa", "He pays for a ship going the other way", "Jonah 1:3"), s("nineveh", "The whole city turns", "Jonah 3:5"),
  ] },
  { id: "exile", title: "Into exile, and home", who: "2 Kings to Nehemiah", glass: "weeping-city", stops: [
    s("jerusalem", "The city falls", "2 Kings 25:1"), s("riblah", "The king’s sons are killed before him", "2 Kings 25:6"), s("babylon", "Seventy years", "Jeremiah 29:10"), s("susa", "Esther is queen, and Nehemiah weeps", "Nehemiah 1:4"), s("ahava", "Ezra’s people fast by the river", "Ezra 8:21"), s("jerusalem", "They come home", "Ezra 8:32"),
  ] },
  { id: "jesus", title: "Jesus, from the manger to the mount", who: "The four Gospels", glass: "manger", note: "The Gospels don’t give every road, and don’t always follow the order of days.", stops: [
    s("nazareth", "Gabriel comes to Mary", "Luke 1:30"), s("bethlehem", "He is born", "Luke 2:7"), s("egypt", "They flee by night", "Matthew 2:14"), s("nazareth", "He grows up", "Matthew 2:23"), s("jordan", "He is baptised", "Matthew 3:16"), s("cana", "Water into wine", "John 2:11"),
    s("sychar", "Living water for a woman at a well", "John 4:14"), s("capernaum", "He makes His home by the lake", "Matthew 4:13"), s("nain", "A widow’s son is given back", "Luke 7:15"), s("bethsaida", "A blind man sees", "Mark 8:25"), s("caesarea-philippi", "Peter says who He is", "Mark 8:29"),
    s("jericho-2", "Zacchaeus comes down", "Luke 19:5"), s("bethany", "Lazarus comes out", "John 11:43"), s("jerusalem", "The crowds shout Hosanna", "Matthew 21:9"), s("gethsemane", "He prays, and is arrested", "Matthew 26:39"),
    s("golgotha", "He is crucified", "John 19:18", "Golgotha"), s("jerusalem", "The tomb is empty", "Luke 24:6"), s("emmaus", "Known in the breaking of bread", "Luke 24:31"), { x: [35.2453, 31.7784], name: "The Mount of Olives", did: "He is taken up", ref: "Acts 1:9" },
  ] },
  { id: "paul-1", title: "Paul’s first journey", who: "Acts 13 and 14", glass: "storm-boat", stops: [
    s("antioch", "The church sends them out", "Acts 13:1"), s("seleucia", "They sail", "Acts 13:4"), s("salamis", "They preach in the synagogues", "Acts 13:5"), s("paphos", "The governor believes", "Acts 13:12"), s("perga", "John Mark goes home", "Acts 13:13"), s("antioch-2", "The city gathers to hear", "Acts 13:44", "Antioch in Pisidia"),
    s("iconium", "A plot to stone them", "Acts 14:5"), s("lystra", "Called gods, then stoned", "Acts 14:11"), s("derbe", "Many disciples", "Acts 14:21"), s("attalia", "To the coast", "Acts 14:25"), s("antioch", "God had opened “the door of faith” to the nations", "Acts 14:27"),
  ] },
  { id: "paul-2", title: "Paul’s second journey", who: "Acts 15 to 18", glass: "trumpet", stops: [
    s("antioch", "Paul and Silas set out", "Acts 15:40"), s("derbe", "Back to the churches", "Acts 16:5"), s("lystra", "Timothy joins them", "Acts 16:1"), s("troas", "A man of Macedonia calls in the night", "Acts 16:9"), s("samothrace", "A straight run by sea", "Acts 16:11"), s("neapolis", "They land in Europe", "Acts 16:11"),
    s("philippi", "Lydia, a slave girl and a jailer", "Acts 16:31"), s("thessalonica", "A mob comes looking for them", "Acts 17:6"), s("berea", "They search the Scriptures daily", "Acts 17:11"), s("athens", "The altar to an unknown God", "Acts 17:23"), s("corinth", "A year and a half", "Acts 18:11"),
    s("ephesus", "A promise to return", "Acts 18:21"), s("caesarea", "Home by sea", "Acts 18:22"), s("antioch", "Where it began", "Acts 18:22"),
  ] },
  { id: "paul-3", title: "Paul’s third journey", who: "Acts 18 to 21", glass: "soldier", stops: [
    s("antioch", "He sets out again", "Acts 18:22"), s("ephesus", "Two years, and a riot", "Acts 19:10"), s("philippi", "Passover on the road", "Acts 20:6"), s("troas", "Eutychus falls from the window", "Acts 20:9"), s("assos", "He goes on foot", "Acts 20:13"), s("mitylene", "Island by island", "Acts 20:14"),
    s("miletus", "He says goodbye to the elders", "Acts 20:37"), s("cos", "They sail on", "Acts 21:1"), s("rhodes", "They sail on", "Acts 21:1"), s("patara", "They change ships", "Acts 21:1"), s("tyre", "Whole families kneel on the beach", "Acts 21:5"), s("ptolemais", "One day", "Acts 21:7"),
    s("caesarea", "Agabus ties his own hands", "Acts 21:11"), s("jerusalem", "He is arrested", "Acts 21:33"),
  ] },
  { id: "rome", title: "Paul’s voyage to Rome", who: "Acts 27 and 28", glass: "storm-boat", stops: [
    s("caesarea", "Two years in custody", "Acts 24:27"), s("sidon", "Friends care for him", "Acts 27:3"), s("myra", "A grain ship for Italy", "Acts 27:5"), s("cnidus", "Against the wind", "Acts 27:7"), s("fair-havens", "Paul warns them, and nobody listens", "Acts 27:11"), s("malta", "Shipwreck, and nobody lost", "Acts 28:1"),
    s("syracuse", "Three days", "Acts 28:12"), s("rhegium", "A south wind", "Acts 28:13"), s("puteoli", "Seven days with believers", "Acts 28:13"), s("forum-of-appius", "The church comes out to meet him", "Acts 28:15"), s("rome", "The gospel, unhindered", "Acts 28:31"),
  ] },
  { id: "seven", title: "Seven letters to seven churches", who: "Revelation 1 to 3", glass: "lamp-stand", stops: [
    s("patmos", "John sees the risen Jesus", "Revelation 1:9"), s("ephesus", "First love, lost", "Revelation 2:4"), s("smyrna", "Poor, and told not to fear", "Revelation 2:10"), s("pergamum", "True to His name in a hard place", "Revelation 2:13"), s("thyatira", "Told to hold on", "Revelation 2:25"),
    s("sardis", "Asleep, and called to wake", "Revelation 3:2"), s("philadelphia", "Little strength, and an open door", "Revelation 3:8"), s("laodicea", "Neither cold nor hot", "Revelation 3:20"),
  ] },
];
