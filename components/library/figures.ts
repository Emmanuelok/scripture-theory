/* Every interactive diagram on the platform, with the page it lives on.
   Shared by the gallery (/figures) and the Library hub's filter. */

export type FigureGroup = "Story" | "Doctrine" | "Time" | "Prayer & Practice" | "Mission" | "Walk";

export type FigureEntry = {
  title: string;
  blurb: string;
  href: string;
  group: FigureGroup;
  /** The window that stands for it, in /public/glass. */
  glass: string;
};

export const FIGURE_GROUPS: FigureGroup[] = ["Story", "Doctrine", "Time", "Prayer & Practice", "Mission", "Walk"];

export const FIGURE_GROUP_NOTES: Record<FigureGroup, string> = {
  Story: "Drawings of the one Story the Bible tells.",
  Doctrine: "Shapes that show what the Church confesses.",
  Time: "The hours of the day, the week and the Christian year.",
  "Prayer & Practice": "How the old paths of prayer and practice are laid out.",
  Mission: "How the Church is sent from the upper room to the ends of the earth.",
  Walk: "Pictures of your own walk, drawn from what is kept on this device.",
};

export const FIGURES: FigureEntry[] = [
  // Story / Bible
  { title: "Bible timeline", blurb: "Who was king, who the prophets were and what happened, in any year.", href: "/timeline", group: "Story", glass: "calvary" },
  { title: "Days of Creation", blurb: "The seven days of Genesis 1 and 2 as one round window.", href: "/timeline#creation", group: "Story", glass: "day-lights" },
  { title: "Gospel Arc", blurb: "God, our sin, Jesus and your answer, in four windows.", href: "/gospel", group: "Story", glass: "gospel" },
  { title: "Roman Road", blurb: "Five verses from Romans, from sin to everyone who calls.", href: "/gospel", group: "Story", glass: "chain" },
  { title: "Canon Panorama", blurb: "All 66 books, a window for each, lit by what you read.", href: "/bible", group: "Story", glass: "bible" },
  { title: "Christ in Every Book", blurb: "How each of the 66 books shows Jesus.", href: "/jesus#canonical-sweep", group: "Story", glass: "jesus" },
  { title: "Christ's Footsteps", blurb: "Fourteen places, from Bethlehem to the Ascension.", href: "/jesus", group: "Story", glass: "nets" },
  { title: "Genealogy of Christ", blurb: "Matthew's three sets of fourteen, with the women in gold.", href: "/jesus", group: "Story", glass: "wheat" },
  { title: "Seven I AM Sayings", blurb: "Seven things Jesus says He is, around the name of God.", href: "/jesus", group: "Story", glass: "vine" },
  { title: "Salvation Bridge", blurb: "The cross laid across the chasm between us and God.", href: "/gospel", group: "Story", glass: "home-road" },
  { title: "Beatitudes Ladder", blurb: "Eight blessings, each a step nearer the kingdom.", href: "/beatitudes", group: "Story", glass: "beatitudes" },
  { title: "Sermon on the Mount", blurb: "Matthew 5 to 7 in eight movements that climb to the rock.", href: "/beatitudes", group: "Story", glass: "rock-house" },
  { title: "Seven Last Words", blurb: "The seven sayings of Jesus from the cross.", href: "/seven-words", group: "Story", glass: "seven-words" },
  { title: "The Twelve", blurb: "The apostles around Christ.", href: "/apostles", group: "Story", glass: "apostles" },

  // Doctrine
  { title: "Trinity Shield", blurb: "The medieval shield of the faith: three Persons, one God.", href: "/resources/creeds", group: "Doctrine", glass: "creeds" },
  { title: "Ordo Salutis", blurb: "The order of salvation in nine windows.", href: "/beliefs", group: "Doctrine", glass: "robe" },
  { title: "Spiritual Gifts Wheel", blurb: "Twenty gifts named in the New Testament, around love.", href: "/gifts", group: "Doctrine", glass: "gifts" },
  { title: "Armor of God", blurb: "Put on each piece of the armour of Ephesians 6.", href: "/armor", group: "Doctrine", glass: "soldier" },
  { title: "Fruit of the Spirit", blurb: "Nine petals of one fruit.", href: "/fruit", group: "Doctrine", glass: "fruit" },

  // Time
  { title: "Church Year Wheel", blurb: "The Christian year, week by week, with today marked.", href: "/calendar", group: "Time", glass: "calendar" },
  { title: "Daily prayer clock", blurb: "Four times of prayer on a clock the colour of the sky.", href: "/hours", group: "Time", glass: "hours" },
  { title: "Sabbath Rhythm", blurb: "Six days of work and one of rest.", href: "/sabbath", group: "Time", glass: "sabbath" },

  // Prayer & Practice
  { title: "Lord's Prayer Diagram", blurb: "The shape Jesus gave the prayer, in eight lights.", href: "/pray", group: "Prayer & Practice", glass: "pray" },
  { title: "ACTS Prayer Wheel", blurb: "Adoration, confession, thanksgiving and supplication.", href: "/pray", group: "Prayer & Practice", glass: "secret-place" },
  { title: "Examen Flow", blurb: "Four steps to end the day with God.", href: "/examen", group: "Prayer & Practice", glass: "examen" },
  { title: "Rule of Life Dial", blurb: "Daily, weekly, monthly and yearly, around the Vine.", href: "/rule", group: "Prayer & Practice", glass: "rule" },
  { title: "Disciplines Wheel", blurb: "Eight practices that have shaped Christians for centuries.", href: "/resources/disciplines", group: "Prayer & Practice", glass: "disciplines" },

  // Mission
  { title: "Sending Compass", blurb: "Five rays of the Great Commission.", href: "/sending", group: "Mission", glass: "sending" },
  { title: "Acts 1:8 Circles", blurb: "From Jerusalem to the ends of the earth.", href: "/witness", group: "Mission", glass: "nations" },
  { title: "Discipleship Stations", blurb: "Seven stations, from praying for someone to them walking with another.", href: "/disciple/journey", group: "Mission", glass: "disciple" },
  { title: "Vocation Funnel", blurb: "From the call every believer shares to one sending.", href: "/vocation", group: "Mission", glass: "vocation" },

  // Walk
  { title: "Heart Compass", blurb: "Eight practices that all point to Christ.", href: "/me", group: "Walk", glass: "heart" },
  { title: "Practice Heatmap", blurb: "A year of your own practice, kept on this device.", href: "/me", group: "Walk", glass: "practices" },
  { title: "Memory Progress", blurb: "Each verse you are learning, and how well you know it.", href: "/memory", group: "Walk", glass: "memory" },
];

export function figureGroupSlug(group: FigureGroup): string {
  return group.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}
