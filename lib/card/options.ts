/** What a verse card can look like. The ids are older than the names, so links sent before still work. */
export const CARD_TEMPLATES = [
  { id: "minimal", label: "Window" },
  { id: "classic", label: "Page" },
  { id: "sunrise", label: "Arch" },
  { id: "aurora", label: "Glass" },
  { id: "banner", label: "Headline" },
  { id: "quiet", label: "Words only" },
] as const;
export type CardTemplate = (typeof CARD_TEMPLATES)[number]["id"];

export const CARD_COLOURS = [
  { id: "light", label: "Page", swatch: "#fbf8f2" },
  { id: "dark", label: "Hall", swatch: "#1c1714" },
  { id: "sepia", label: "Wheat", swatch: "#f3dfa6" },
  { id: "midnight", label: "Night", swatch: "#14246a" },
  { id: "olive", label: "Field", swatch: "#1c5b34" },
  { id: "dawn", label: "Ember", swatch: "#a02a18" },
] as const;
export type CardColour = (typeof CARD_COLOURS)[number]["id"];

export const CARD_SHAPES = [
  { id: "square", label: "Square", use: "a post" },
  { id: "story", label: "Tall", use: "a story or status" },
  { id: "landscape", label: "Wide", use: "a slide" },
] as const;
export type CardShape = (typeof CARD_SHAPES)[number]["id"];

export const CARD_SIZES = [
  { id: "s", label: "Small" },
  { id: "auto", label: "Fitted" },
  { id: "xl", label: "Large" },
] as const;
export type CardSize = (typeof CARD_SIZES)[number]["id"];
