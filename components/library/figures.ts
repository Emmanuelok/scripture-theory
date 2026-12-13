import type { MiniFigureId } from "@/components/library/MiniFigure";

/* Every interactive diagram on the platform, with the page it lives on.
   Shared by the gallery (/figures) and the Library hub's filter. */

export type FigureGroup = "Story" | "Doctrine" | "Time" | "Prayer & Practice" | "Mission" | "Walk";

export type FigureEntry = {
  title: string;
  blurb: string;
  href: string;
  group: FigureGroup;
  /** Which thumbnail sketch stands in for it in the gallery. */
  sketch: MiniFigureId;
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
  { title: "Biblical Timeline", blurb: "Eleven eras of history, with the line rising to its peak at the Cross.", href: "/timeline", group: "Story", sketch: "line" },
  { title: "Days of Creation", blurb: "The seven days of Genesis 1-2 as a circle of form-and-fill petals.", href: "/timeline#creation", group: "Story", sketch: "petals" },
  { title: "Gospel Arc", blurb: "The four movements of God, Sin, Jesus and Response, drawn as a fall and a rise.", href: "/gospel", group: "Story", sketch: "arc" },
  { title: "Roman Road", blurb: "A winding road through five Romans verses, from sin to whoever calls.", href: "/gospel", group: "Story", sketch: "road" },
  { title: "Canon Panorama", blurb: "All 66 books as colour-coded bars sized by chapter count.", href: "/bible", group: "Story", sketch: "bars" },
  { title: "Christ in Every Book", blurb: "Sixty-six division-coloured tiles, each carrying its 'Jesus is…' headline.", href: "/jesus#canonical-sweep", group: "Story", sketch: "tiles" },
  { title: "Christ's Footsteps", blurb: "A schematic walk through the places of His earthly ministry.", href: "/jesus", group: "Story", sketch: "road" },
  { title: "Genealogy of Christ", blurb: "Matthew 1's three sets of fourteen, with the four women highlighted.", href: "/jesus", group: "Story", sketch: "tree" },
  { title: "Seven I AM Sayings", blurb: "Seven self-disclosures of Jesus orbiting the divine name ἐγώ εἰμι.", href: "/jesus", group: "Story", sketch: "orbit" },
  { title: "Salvation Bridge", blurb: "The gospel pictured as a cross that bridges the chasm between two cliffs.", href: "/gospel", group: "Story", sketch: "bridge" },
  { title: "Beatitudes Ladder", blurb: "Eight blessings as ascending stair-steps to the kingdom.", href: "/beatitudes", group: "Story", sketch: "ladder" },
  { title: "Sermon on the Mount", blurb: "How Matthew 5-7 is built, in eight movements that rise to the rock.", href: "/beatitudes", group: "Story", sketch: "mount" },
  { title: "Seven Last Words", blurb: "Jesus' seven sayings from the cross laid along the beam itself.", href: "/seven-words", group: "Story", sketch: "cross" },
  { title: "The Twelve", blurb: "The apostles as a constellation orbiting Christ at the centre.", href: "/apostles", group: "Story", sketch: "twelve" },

  // Doctrine
  { title: "Trinity Shield", blurb: "The medieval Scutum Fidei, showing three Persons in one God.", href: "/resources/creeds", group: "Doctrine", sketch: "trinity" },
  { title: "Ordo Salutis", blurb: "The order of salvation as a left-to-right cascade.", href: "/beliefs", group: "Doctrine", sketch: "flow" },
  { title: "Spiritual Gifts Wheel", blurb: "Twenty gifts named in the New Testament, around love at the centre.", href: "/gifts", group: "Doctrine", sketch: "wheel" },
  { title: "Armor of God", blurb: "A labelled silhouette of the Ephesians 6 armour.", href: "/armor", group: "Doctrine", sketch: "armor" },
  { title: "Fruit of the Spirit", blurb: "Nine petals of one fruit (Galatians 5:22-23).", href: "/fruit", group: "Doctrine", sketch: "petals" },

  // Time
  { title: "Church Year Wheel", blurb: "Nine colour-coded season arcs with a pointer at today.", href: "/calendar", group: "Time", sketch: "wheel" },
  { title: "Daily Office Clock", blurb: "A 24-hour clock face with the four offices and a hand that follows the current hour.", href: "/hours", group: "Time", sketch: "clock" },
  { title: "Sabbath Rhythm", blurb: "Six work-tiles and one flame-coloured rest tile.", href: "/sabbath", group: "Time", sketch: "week" },

  // Prayer & Practice
  { title: "Lord's Prayer Diagram", blurb: "The shape Jesus gave the prayer: the address, the Godward and usward petitions, and the doxology.", href: "/pray", group: "Prayer & Practice", sketch: "flow" },
  { title: "ACTS Prayer Wheel", blurb: "Adoration, Confession, Thanksgiving and Supplication, moving clockwise round the wheel.", href: "/pray", group: "Prayer & Practice", sketch: "wheel" },
  { title: "Examen Flow", blurb: "The four evening steps of thanking, noticing, repenting and asking.", href: "/examen", group: "Prayer & Practice", sketch: "flow" },
  { title: "Rule of Life Dial", blurb: "Daily, weekly, monthly and yearly bands around Christ.", href: "/rule", group: "Prayer & Practice", sketch: "rings" },
  { title: "Disciplines Wheel", blurb: "Eight historic disciplines as spokes around Christ.", href: "/resources/disciplines", group: "Prayer & Practice", sketch: "orbit" },

  // Mission
  { title: "Sending Compass", blurb: "Five rays of the Great Commission radiating outward from Christ.", href: "/sending", group: "Mission", sketch: "compass" },
  { title: "Acts 1:8 Circles", blurb: "Widening circles from Jerusalem to Judea, Samaria and the ends of the earth.", href: "/witness", group: "Mission", sketch: "rings" },
  { title: "Discipleship Stations", blurb: "Seven stations from praying-for to reproducing.", href: "/disciple/journey", group: "Mission", sketch: "line" },
  { title: "Vocation Funnel", blurb: "From the general call to particular sending.", href: "/vocation", group: "Mission", sketch: "funnel" },

  // Walk
  { title: "Heart Compass", blurb: "Eight practices as compass directions, all pointing inward to Christ.", href: "/me", group: "Walk", sketch: "compass" },
  { title: "Practice Heatmap", blurb: "A year of your practice as a grid, drawn from the profile kept on this device.", href: "/me", group: "Walk", sketch: "tiles" },
  { title: "Memory Progress", blurb: "Each verse in the memory set, shaded by how well you know it.", href: "/memory", group: "Walk", sketch: "bars" },
];

export function figureGroupSlug(group: FigureGroup): string {
  return group.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}
