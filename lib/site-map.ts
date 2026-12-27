import type { GlyphId } from "@/components/ui/Glyph";

/* ──────────────────────────────────────────────────────────────────
   THE SITE MAP — one source of truth for navigation.

   Everything that helps a believer find their way is generated from
   this file: the desktop mega-menu, the mobile tab bar and menu sheet,
   the contextual section bar + breadcrumbs under the header, the
   command palette (⌘K), the footer, the /explore directory, and the
   "more in this section" rails at the foot of pages.

   Before this file existed the same links were hand-maintained in six
   places (header, footer ×2 columns, the home grid, the Resources hub,
   the personal sub-nav) and had drifted apart. Add a route here once
   and it appears everywhere it should.

   Six rooms, plus the personal one:
     Today · Bible · Pray · Grow · Library · Together · Me
────────────────────────────────────────────────────────────────── */

export type SectionId = "today" | "bible" | "pray" | "grow" | "library" | "together" | "me";

export type NavItem = {
  href: string;
  title: string;
  /** One line, plain words. Shown in menus, the palette and the directory. */
  desc: string;
  glyph: GlyphId;
  /** Extra words the command palette should match on. */
  keywords?: string;
  /**
   * True when this entry is a cross-listing of a page whose real home is
   * another section. Cross-listed items show in menus but never decide the
   * breadcrumb or section bar for that route.
   */
  alias?: boolean;
  /** Tiny label shown beside the title — "New", "Live", "Private". */
  badge?: string;
};

export type NavGroup = {
  id: string;
  title: string;
  items: NavItem[];
};

export type NavSection = {
  id: SectionId;
  title: string;
  /** Short verb-phrase used on the mobile tab + menu headings. */
  tagline: string;
  /** Longer line used on hubs and in the directory. */
  blurb: string;
  /** The section's hub page. */
  href: string;
  glyph: GlyphId;
  groups: NavGroup[];
  /** hrefs shown as quick chips in the section bar when on the hub itself. */
  highlights: string[];
};

export const SECTIONS: NavSection[] = [
  {
    id: "today",
    title: "Today",
    tagline: "Day by day",
    blurb: "Three small things a day, shaped for where you are with Jesus.",
    href: "/today",
    glyph: "sun",
    highlights: ["/today", "/hours", "/devotional", "/calendar", "/pray/nations"],
    groups: [
      {
        id: "daily",
        title: "This day",
        items: [
          { href: "/today", title: "Today", desc: "Your reading, prayer and next step for today.", glyph: "sun", keywords: "daily dashboard home rhythm" },
          { href: "/hours", title: "The Daily Office", desc: "Morning, midday, evening and night prayer, with psalms that change every day.", glyph: "hours", keywords: "lauds vespers compline canonical hours liturgy" },
          { href: "/devotional", title: "Devotionals", desc: "A short, Christ-centred reflection for every day.", glyph: "lamp", keywords: "devotion reflection daily reading" },
          { href: "/calendar", title: "The Christian Year", desc: "Where we are in the Church's year, from Advent to Christ the King.", glyph: "calendar", keywords: "liturgical season advent lent easter pentecost" },
          { href: "/pray/nations", title: "Today's nation", desc: "One nation a day, prayed for by name.", glyph: "globe", alias: true },
        ],
      },
    ],
  },
  {
    id: "bible",
    title: "Bible",
    tagline: "The Word",
    blurb: "Read, search, hear, memorise and study all sixty-six books.",
    href: "/bible",
    glyph: "open-book",
    highlights: ["/bible", "/search", "/read", "/people", "/bible/voices", "/two-tongues", "/leave", "/memory"],
    groups: [
      {
        id: "read",
        title: "Read",
        items: [
          { href: "/bible", title: "All 66 books", desc: "Open any chapter to highlight, make notes, listen or compare.", glyph: "open-book", keywords: "scripture old testament new testament read chapter" },
          { href: "/search", title: "Search the Bible", desc: "Search all of Scripture and the whole library at once.", glyph: "search", keywords: "find verse concordance lookup" },
          { href: "/read", title: "Reading plans", desc: "Guided plans such as John in 30 days, the Psalms or the whole Bible.", glyph: "scroll", keywords: "plan schedule bible in a year" },
          { href: "/read/build", title: "Build a plan", desc: "Choose the books and a pace, and we'll make a plan for you.", glyph: "pen", keywords: "custom plan builder" },
          { href: "/bible/translations", title: "Translations", desc: "The editions we offer and the people who made each one.", glyph: "library", keywords: "KJV WEB ASV versions languages" },
          { href: "/two-tongues", title: "Two tongues", desc: "Read side by side in the language of home and your own.", glyph: "people", keywords: "bilingual grandparent grandchild languages mother tongue record voice", badge: "New" },
        ],
      },
      {
        id: "keep",
        title: "Keep",
        items: [
          { href: "/memory", title: "Scripture memory", desc: "Hide the Word in your heart, step by step from reading to reciting.", glyph: "memory", keywords: "memorize memorise verses" },
          { href: "/bible/my", title: "My highlights & notes", desc: "Everything you've highlighted or noted.", glyph: "bookmark", keywords: "bookmarks notes highlights my bible", badge: "Private" },
          { href: "/leave", title: "The Bible I leave you", desc: "Write in the margins to someone you love, then hand them the whole Bible in one locked file.", glyph: "heart", keywords: "legacy inheritance letter gift family margins notes keepsake", badge: "New" },
        ],
      },
      {
        id: "see",
        title: "See Christ",
        items: [
          { href: "/jesus", title: "Jesus in every book", desc: "How each book, from Genesis to Revelation, points to Christ.", glyph: "cross", keywords: "christ in scripture typology" },
          { href: "/people", title: "Everyone in the Bible", desc: "Three thousand people, each with a window, a family and every verse that names them.", glyph: "people", keywords: "who characters names family tree genealogy ancestors related", badge: "New" },
          { href: "/word", title: "The words behind the words", desc: "Hebrew and Greek words, with every verse where each one stands.", glyph: "book", keywords: "hebrew greek aramaic strongs lexicon original language word study", badge: "New" },
          { href: "/bible/voices", title: "Every voice", desc: "Who says it? Everyone who speaks in the Bible, with every word they say.", glyph: "message", keywords: "who said speaker characters people conversation", badge: "New" },
          { href: "/timeline", title: "Biblical timeline", desc: "The Story told in eleven eras, from creation to His return.", glyph: "timeline", keywords: "history chronology eras" },
          { href: "/atlas", title: "Bible atlas", desc: "Every place the Bible names, in one great window. Walk with Abraham, Jesus or Paul, stop by stop.", glyph: "map", keywords: "maps geography israel places journeys exodus paul missionary", badge: "New" },
          { href: "/places", title: "Every place, A to Z", desc: "More than twelve hundred towns, rivers and hills, each with its verses.", glyph: "map", keywords: "where cities towns geography index" },
        ],
      },
    ],
  },
  {
    id: "pray",
    title: "Pray",
    tagline: "Prayer & practices",
    blurb: "Learn to pray, intercede for the world, and walk the old paths.",
    href: "/pray",
    glyph: "hands",
    highlights: ["/pray", "/practices", "/pray/nations", "/pray/wall", "/hours", "/secret-place", "/examen"],
    groups: [
      {
        id: "prayer",
        title: "Prayer",
        items: [
          { href: "/pray", title: "Learn to pray", desc: "The Lord's Prayer line by line, and the ACTS pattern.", glyph: "hands", keywords: "how to pray lords prayer acts" },
          { href: "/practices", title: "All practices", desc: "Twenty-three ancient practices that you can browse and search.", glyph: "flame", keywords: "spiritual practices disciplines hub" },
          { href: "/hours", title: "The Daily Office", desc: "Four short prayer offices through the day.", glyph: "hours", alias: true },
          { href: "/listen", title: "Listening prayer", desc: "Scripture and silence, with a journal for testing what you hear.", glyph: "ear", keywords: "hearing god voice silence" },
          { href: "/examen", title: "Daily Examen", desc: "End the day with Him in five minutes.", glyph: "examen", keywords: "review of the day ignatius" },
          { href: "/secret-place", title: "The Secret Place", desc: "Your journal, prayers and gratitudes, kept only on this device.", glyph: "door", alias: true, badge: "Private" },
        ],
      },
      {
        id: "world",
        title: "For the world",
        items: [
          { href: "/pray/nations", title: "The nations", desc: "A different nation every day, with prayer points.", glyph: "globe", keywords: "countries intercession missions world" },
          { href: "/pray/live", title: "Pray the news", desc: "A live map of what the world is carrying today.", glyph: "wave", keywords: "live world news map", badge: "Live" },
          { href: "/pray/wall", title: "Prayer Wall", desc: "Carry one another's requests across the global Body.", glyph: "people", keywords: "prayer requests community" },
          { href: "/persecuted", title: "The persecuted Church", desc: "Remember the prisoners, focusing on one nation each month.", glyph: "chain", keywords: "persecution suffering church hebrews 13" },
        ],
      },
      {
        id: "heart",
        title: "Healing the heart",
        items: [
          { href: "/lament", title: "Lament", desc: "Five movements through grief and unanswered prayer.", glyph: "lament", keywords: "grief sorrow psalms suffering" },
          { href: "/forgive", title: "Forgiveness", desc: "A scriptural walk of release.", glyph: "forgive", keywords: "forgive bitterness reconcile" },
          { href: "/heal", title: "Healing prayer", desc: "Pray for the sick as James 5 teaches, and keep a record.", glyph: "heal", keywords: "sickness anointing healing" },
          { href: "/bedside", title: "Bedside", desc: "Psalms and prayers for sitting with someone who is dying, or whose memory is fading.", glyph: "lamp", keywords: "dying death hospice dementia alzheimers elderly comfort hospital", badge: "New" },
          { href: "/fast", title: "Fasting", desc: "A biblical guide and a private tracker.", glyph: "fast", keywords: "fast daniel fast abstain" },
        ],
      },
      {
        id: "rhythms",
        title: "Rhythms & home",
        items: [
          { href: "/rule", title: "Rule of Life", desc: "A trellis of daily, weekly and monthly practices.", glyph: "rule", keywords: "habits trellis rhythm" },
          { href: "/sabbath", title: "Sabbath", desc: "Plan a day of rest you can actually keep.", glyph: "sabbath", keywords: "rest lords day" },
          { href: "/family", title: "Family altar", desc: "Ten minutes of household worship each day.", glyph: "altar", keywords: "family worship household children" },
          { href: "/marriage", title: "Marriage rhythm", desc: "Seven daily prayer themes for your spouse.", glyph: "rings", keywords: "husband wife spouse" },
          { href: "/parenting", title: "Parenting rhythm", desc: "Pray for your children by name.", glyph: "tree", keywords: "children kids parents" },
          { href: "/communion", title: "The Lord's Supper at home", desc: "A reverent liturgy for the table.", glyph: "bread", keywords: "eucharist communion bread wine" },
        ],
      },
    ],
  },
  {
    id: "grow",
    title: "Grow",
    tagline: "Discipleship",
    blurb: "Courses, the Path and spiritual formation, from your first yes to making disciples.",
    href: "/grow",
    glyph: "path",
    highlights: ["/gospel", "/new-believer", "/course", "/track", "/disciple", "/gifts", "/calling"],
    groups: [
      {
        id: "begin",
        title: "Begin",
        items: [
          { href: "/gospel", title: "The Gospel", desc: "The one message, told in eight languages.", glyph: "cross", keywords: "good news salvation saved jesus" },
          { href: "/new-believer", title: "Just said yes?", desc: "Your first thirty days with Jesus.", glyph: "sparkles", keywords: "new believer new christian first steps" },
          { href: "/start", title: "Start here", desc: "Tell us where you are and we'll shape the platform around you.", glyph: "compass", keywords: "onboarding personalise setup" },
        ],
      },
      {
        id: "courses",
        title: "Courses",
        items: [
          { href: "/course", title: "Foundations of the Faith", desc: "Twelve weeks through the core of Christianity.", glyph: "graduation", keywords: "course class lessons foundations" },
          { href: "/track", title: "Growth tracks", desc: "Further courses on the Story of God, knowing God and making disciples.", glyph: "library", keywords: "tracks courses curriculum" },
          { href: "/cohort", title: "Cohorts", desc: "Take a course together with a small group.", glyph: "people", keywords: "group study together class" },
          { href: "/course/lead", title: "Lead a group", desc: "What a facilitator needs for each week of the course.", glyph: "megaphone", keywords: "leader facilitator teach" },
        ],
      },
      {
        id: "road",
        title: "The road",
        items: [
          { href: "/disciple", title: "The Path", desc: "Find your next obedient step through twelve stages.", glyph: "path", keywords: "stages discipleship pathway" },
          { href: "/gifts", title: "Spiritual gifts", desc: "Discern how the Spirit has shaped you to serve.", glyph: "dove", keywords: "gifts inventory assessment" },
          { href: "/fruit", title: "Fruit of the Spirit", desc: "A periodic check on how you're growing.", glyph: "fruit", keywords: "love joy peace patience galatians 5" },
          { href: "/calling", title: "Calling", desc: "Seven steps for discerning direction.", glyph: "compass", keywords: "vocation direction purpose" },
          { href: "/vocation", title: "Vocation & seminary", desc: "Weighing ministry, Bible school and seminary.", glyph: "graduation", keywords: "seminary bible school ministry training" },
          { href: "/apologetics", title: "Hard questions", desc: "Pastoral, honest answers about God, suffering and science.", glyph: "shield", keywords: "apologetics doubt answers questions" },
        ],
      },
    ],
  },
  {
    id: "library",
    title: "Library",
    tagline: "Study & reference",
    blurb: "The Church's shelf of creeds, hymns, sermons, maps, diagrams and a glossary.",
    href: "/resources",
    glyph: "library",
    highlights: [
      "/resources/topical-index",
      "/resources/glossary",
      "/resources/creeds",
      "/hymns",
      "/sermon-library",
      "/figures",
      "/kids",
    ],
    groups: [
      {
        id: "study",
        title: "Study",
        items: [
          { href: "/resources", title: "Library home", desc: "All the study tools, gathered on one shelf.", glyph: "library", keywords: "resources tools" },
          { href: "/resources/topical-index", title: "Topical Scripture", desc: "What the Bible says, by life situation.", glyph: "open-book", keywords: "topics anxiety grief verses about" },
          { href: "/resources/glossary", title: "Glossary", desc: "Theological words in plain language.", glyph: "tablet", keywords: "dictionary terms definitions theology" },
          { href: "/resources/creeds", title: "Historic creeds", desc: "What the Church has confessed since the first centuries.", glyph: "wreath", keywords: "apostles nicene creed confession" },
          { href: "/resources/disciplines", title: "Spiritual disciplines", desc: "How the saints have actually grown.", glyph: "rule", keywords: "disciplines habits formation" },
        ],
      },
      {
        id: "visual",
        title: "Seen & drawn",
        items: [
          { href: "/figures", title: "Visual diagrams", desc: "All the interactive figures on the platform.", glyph: "figure", keywords: "diagrams charts interactive figures" },
          { href: "/apostles", title: "The Twelve", desc: "The apostles, as a constellation.", glyph: "people", keywords: "apostles disciples twelve" },
          { href: "/beatitudes", title: "The Beatitudes", desc: "The ladder of the blessed life.", glyph: "wave", keywords: "sermon on the mount blessed" },
          { href: "/armor", title: "The Armor of God", desc: "Ephesians 6, piece by piece.", glyph: "shield", keywords: "ephesians 6 spiritual warfare" },
          { href: "/seven-words", title: "The Seven Last Words", desc: "What Jesus said from the Cross.", glyph: "cross", keywords: "good friday cross sayings" },
        ],
      },
      {
        id: "voices",
        title: "Voices",
        items: [
          { href: "/hymns", title: "Hymns", desc: "The songs the Church has sung for centuries.", glyph: "harp", keywords: "songs worship music wesley watts" },
          { href: "/sermon-library", title: "Sermon library", desc: "The great preachers, from Chrysostom to Spurgeon.", glyph: "megaphone", keywords: "sermons preaching spurgeon" },
          { href: "/sermons", title: "My sermon notes", desc: "Catch what your pastor preaches.", glyph: "pen", keywords: "notes sunday church sermon", badge: "Private" },
          { href: "/devotional", title: "Devotionals", desc: "A reflection for every day.", glyph: "lamp", alias: true },
        ],
      },
      {
        id: "household",
        title: "For the household",
        items: [
          { href: "/kids", title: "Bible stories for kids", desc: "Sixteen read-aloud stories, ages 3 to 10.", glyph: "sparkles", keywords: "children kids stories" },
          { href: "/family", title: "Family altar", desc: "Daily household worship in seven steps.", glyph: "altar", alias: true },
        ],
      },
    ],
  },
  {
    id: "together",
    title: "Together",
    tagline: "The Body & the mission",
    blurb: "Find a church, tell your story, and carry Jesus to the world.",
    href: "/together",
    glyph: "people",
    highlights: ["/connect", "/every-tongue", "/witness", "/sending", "/pray/wall", "/cohort"],
    groups: [
      {
        id: "church",
        title: "Belong",
        items: [
          { href: "/connect", title: "Find a church", desc: "Congregations near you, from every faithful tradition.", glyph: "church", keywords: "local church congregation near me" },
          { href: "/connect/claim", title: "Pastors: claim your church", desc: "So we can introduce newcomers to you.", glyph: "key", keywords: "pastor claim listing" },
          { href: "/connect/dashboard", title: "Pastor dashboard", desc: "Manage introductions and care for newcomers.", glyph: "people", keywords: "pastor dashboard shepherd" },
          { href: "/cohort", title: "Cohorts", desc: "Study together in a small group.", glyph: "people", alias: true },
          { href: "/every-tongue", title: "Every tongue at once", desc: "One person leads. Every phone in the room follows in its own language.", glyph: "globe", keywords: "multilingual church service translation languages projector shared reading together", badge: "New" },
        ],
      },
      {
        id: "witness",
        title: "Go",
        items: [
          { href: "/witness", title: "Witness", desc: "Testimonies of Jesus, and how to share yours.", glyph: "message", keywords: "testimony testimonies evangelism share faith" },
          { href: "/witness/share", title: "Share your story", desc: "Tell what He has done.", glyph: "pen", keywords: "testimony submit story" },
          { href: "/sending", title: "Sent", desc: "The Great Commission is for every believer.", glyph: "flame", keywords: "mission great commission project wall of yeses" },
          { href: "/disciple/journey", title: "Those I'm walking with", desc: "The people you're praying for and discipling.", glyph: "path", alias: true, badge: "Private" },
        ],
      },
      {
        id: "carry",
        title: "Carry one another",
        items: [
          { href: "/pray/wall", title: "Prayer Wall", desc: "Requests from across the global Body.", glyph: "people", alias: true },
          { href: "/persecuted", title: "The persecuted Church", desc: "Remember the prisoners.", glyph: "chain", alias: true },
          { href: "/give", title: "Support the work", desc: "It's free and ad-free, and you're welcome to help if you'd like.", glyph: "heart", keywords: "donate give support" },
        ],
      },
    ],
  },
  {
    id: "me",
    title: "Me",
    tagline: "My walk",
    blurb: "A record of your walk, kept on this device.",
    href: "/me",
    glyph: "user",
    highlights: ["/me", "/secret-place", "/disciple/journey", "/saved", "/bible/my", "/memory", "/account"],
    groups: [
      {
        id: "walk",
        title: "My walk",
        items: [
          { href: "/me", title: "My walk", desc: "Where He has walked with you.", glyph: "user", keywords: "profile dashboard me progress" },
          { href: "/secret-place", title: "The Secret Place", desc: "Your journal, prayers and gratitudes, never synced.", glyph: "door", keywords: "journal diary private prayer", badge: "Private" },
          { href: "/disciple/journey", title: "Discipleship journey", desc: "Those you're praying for and walking with.", glyph: "path", keywords: "disciples people praying for" },
          { href: "/saved", title: "Saved", desc: "Pages and verses you've kept for later.", glyph: "bookmark", keywords: "bookmarks favourites saved later", badge: "New" },
          { href: "/bible/my", title: "My highlights & notes", desc: "Everything you've marked in Scripture.", glyph: "bookmark", alias: true },
          { href: "/memory", title: "Scripture memory", desc: "The verses you're hiding in your heart.", glyph: "memory", alias: true },
        ],
      },
      {
        id: "settings",
        title: "Settings",
        items: [
          { href: "/account", title: "Account & sync", desc: "Optional sign-in to carry your walk between devices.", glyph: "key", keywords: "sign in login sync account" },
          { href: "/accessibility", title: "Accessibility", desc: "Text size, contrast, motion and reading font.", glyph: "settings", keywords: "a11y text size contrast dyslexic" },
          { href: "/help", title: "Help", desc: "How everything works.", glyph: "info", keywords: "faq support how to" },
        ],
      },
    ],
  },
];

/** Pages about the platform itself — footer + palette, no section. */
export const ABOUT_LINKS: NavItem[] = [
  { href: "/about", title: "About", desc: "Why this platform exists.", glyph: "info", keywords: "mission story" },
  { href: "/beliefs", title: "What we believe", desc: "Our statement of faith.", glyph: "wreath", keywords: "doctrine statement of faith" },
  { href: "/privacy", title: "Privacy", desc: "What we never collect.", glyph: "key", keywords: "data privacy" },
  { href: "/accessibility", title: "Accessibility", desc: "Make the site easier to read.", glyph: "settings", alias: true },
  { href: "/help", title: "Help", desc: "How everything works.", glyph: "info", alias: true },
  { href: "/whats-new", title: "What's new", desc: "Recent changes to the platform.", glyph: "sparkles", keywords: "changelog updates" },
  { href: "/roadmap", title: "Roadmap", desc: "Where we're headed next.", glyph: "map", keywords: "plans future" },
  { href: "/give", title: "Support the work", desc: "Help keep it free.", glyph: "heart", alias: true },
  { href: "/explore", title: "Explore everything", desc: "A directory of every page on the platform.", glyph: "grid", keywords: "sitemap directory all pages index" },
];

/* ──────────────────────────────────────────────────────────────────
   Lookups
────────────────────────────────────────────────────────────────── */

export function getSection(id: SectionId): NavSection {
  return SECTIONS.find((s) => s.id === id)!;
}

export type Located = {
  section: NavSection;
  group: NavGroup;
  item: NavItem;
};

type IndexEntry = Located & { primary: boolean };

let INDEX: IndexEntry[] | null = null;

function index(): IndexEntry[] {
  if (INDEX) return INDEX;
  const out: IndexEntry[] = [];
  for (const section of SECTIONS) {
    for (const group of section.groups) {
      for (const item of group.items) {
        out.push({ section, group, item, primary: !item.alias });
      }
    }
  }
  INDEX = out;
  return out;
}

/** Every distinct page in the site map (primary listings only), in menu order. */
export function allPages(): Located[] {
  return index().filter((e) => e.primary);
}

/** Flat list for the command palette — primary pages + the about links. */
export function paletteItems(): (NavItem & { sectionTitle: string })[] {
  const seen = new Set<string>();
  const out: (NavItem & { sectionTitle: string })[] = [];
  for (const e of index()) {
    if (!e.primary || seen.has(e.item.href)) continue;
    seen.add(e.item.href);
    out.push({ ...e.item, sectionTitle: e.section.title });
  }
  for (const item of ABOUT_LINKS) {
    if (seen.has(item.href)) continue;
    seen.add(item.href);
    out.push({ ...item, sectionTitle: "About" });
  }
  return out;
}

function normalise(pathname: string): string {
  if (!pathname) return "/";
  const p = pathname.split("?")[0].split("#")[0];
  return p.length > 1 && p.endsWith("/") ? p.slice(0, -1) : p;
}

/**
 * Routes whose section can't be inferred from a listed href (dynamic or
 * nested pages) — matched by prefix, longest first.
 */
const PREFIX_HOMES: [prefix: string, home: string][] = [
  ["/bible/", "/bible"],
  ["/verse/", "/bible"],
  ["/read/", "/read"],
  ["/devotional/", "/devotional"],
  ["/pray/nations/", "/pray/nations"],
  ["/course/", "/course"],
  ["/track/", "/track"],
  ["/cohort/", "/cohort"],
  ["/sabbath/", "/sabbath"],
  ["/vocation/", "/vocation"],
  ["/sending/", "/sending"],
  ["/witness/", "/witness"],
  ["/connect/", "/connect"],
  ["/resources/", "/resources"],
  ["/disciple/", "/disciple"],
];

/**
 * Where does this pathname live? Exact primary match first, then the
 * nearest listed ancestor. Returns null for the home page and for pages
 * that sit outside the rooms (about, privacy, admin…).
 */
export function locate(pathname: string): Located | null {
  const path = normalise(pathname);
  if (path === "/") return null;
  const idx = index();

  const exact = idx.find((e) => e.primary && e.item.href === path);
  if (exact) return exact;

  for (const [prefix, home] of PREFIX_HOMES) {
    if (path.startsWith(prefix)) {
      const hit = idx.find((e) => e.primary && e.item.href === home);
      if (hit) return hit;
    }
  }

  // Walk up the path: /a/b/c → /a/b → /a
  const parts = path.split("/").filter(Boolean);
  while (parts.length > 1) {
    parts.pop();
    const parent = "/" + parts.join("/");
    const hit = idx.find((e) => e.primary && e.item.href === parent);
    if (hit) return hit;
  }

  // Section hubs that aren't listed as items (/grow, /together)
  const hub = SECTIONS.find((s) => s.href === path);
  if (hub) {
    const group = hub.groups[0];
    return { section: hub, group, item: { href: hub.href, title: hub.title, desc: hub.blurb, glyph: hub.glyph } };
  }
  return null;
}

/** Which top-level room should light up in the header / tab bar. */
export function activeSection(pathname: string): SectionId | null {
  const path = normalise(pathname);
  if (path === "/saved" || path.startsWith("/account") || path.startsWith("/secret-place")) return "me";
  return locate(path)?.section.id ?? null;
}

export function findItem(href: string): NavItem | null {
  const path = normalise(href);
  const hit = index().find((e) => e.item.href === path && e.primary) ?? index().find((e) => e.item.href === path);
  if (hit) return hit.item;
  return ABOUT_LINKS.find((a) => a.href === path) ?? null;
}

/** Sibling pages for the "more in this section" rail. */
export function siblings(pathname: string, limit = 6): NavItem[] {
  const here = locate(pathname);
  if (!here) return [];
  const path = normalise(pathname);
  const sameGroup = here.group.items.filter((i) => i.href !== path && i.href !== here.item.href);
  const rest = here.section.groups
    .filter((g) => g.id !== here.group.id)
    .flatMap((g) => g.items)
    .filter((i) => !i.alias && i.href !== path);
  const seen = new Set<string>();
  const out: NavItem[] = [];
  for (const i of [...sameGroup, ...rest]) {
    if (seen.has(i.href)) continue;
    seen.add(i.href);
    out.push(i);
    if (out.length >= limit) break;
  }
  return out;
}

/** The five destinations on the mobile tab bar (the fourth opens the menu). */
export const TAB_BAR: { id: SectionId | "explore"; href: string; label: string; glyph: GlyphId }[] = [
  { id: "today", href: "/today", label: "Today", glyph: "sun" },
  { id: "bible", href: "/bible", label: "Bible", glyph: "open-book" },
  { id: "pray", href: "/pray", label: "Pray", glyph: "hands" },
  { id: "explore", href: "/explore", label: "Explore", glyph: "grid" },
  { id: "me", href: "/me", label: "Me", glyph: "user" },
];
