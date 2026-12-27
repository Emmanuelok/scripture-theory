import type { MetadataRoute } from "next";
import { FACTS } from "@/lib/facts";

const SHORTCUT_ICON = [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }];

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Scripture Theory — Meet Jesus in the Word",
    short_name: "Scripture Theory",
    description:
      `A JESUS-centered platform for discipleship around the world, with the Bible in ${FACTS.bibles} trusted translations and ${FACTS.bibleLanguages} languages, daily prayer for the nations, and your journal and prayers kept on your device.`,
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#fbf7f0",
    theme_color: "#b8420c",
    categories: ["books", "education", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon.svg?v=3", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
    // Long-press the app icon for these. Platforms show the first four.
    shortcuts: [
      {
        name: "Today",
        short_name: "Today",
        description: "Your daily time with Jesus",
        url: "/today",
        icons: SHORTCUT_ICON,
      },
      {
        name: "Read the Bible",
        short_name: "Bible",
        description: "Pick up where you left off",
        url: "/bible",
        icons: SHORTCUT_ICON,
      },
      {
        name: "Search Scripture",
        short_name: "Search",
        description: "Find any verse, word or page",
        url: "/search",
        icons: SHORTCUT_ICON,
      },
      {
        name: "Pray",
        short_name: "Pray",
        description: "Pray for the nations and the world",
        url: "/pray",
        icons: SHORTCUT_ICON,
      },
      {
        name: "My Secret Place",
        short_name: "Secret Place",
        description: "Your private place of prayer",
        url: "/secret-place",
        icons: SHORTCUT_ICON,
      },
    ],
  };
}
