/* The parts of the world, on their own so a page can name them without all 244 countries. */
export type Region =
  | "africa"
  | "north-africa-middle-east"
  | "europe"
  | "central-eurasia"
  | "south-asia"
  | "east-asia"
  | "southeast-asia"
  | "oceania"
  | "north-america"
  | "caribbean-central-america"
  | "south-america";

export const regions: Record<Region, string> = {
  africa: "Sub-Saharan Africa",
  "north-africa-middle-east": "North Africa & Middle East",
  europe: "Europe",
  "central-eurasia": "Central Asia & Caucasus",
  "south-asia": "South Asia",
  "east-asia": "East Asia",
  "southeast-asia": "Southeast Asia",
  oceania: "Oceania",
  "north-america": "North America",
  "caribbean-central-america": "Caribbean & Central America",
  "south-america": "South America",
};
