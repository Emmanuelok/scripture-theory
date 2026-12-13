import type { Metadata } from "next";
import ExploreDirectory from "@/components/ExploreDirectory";

export const metadata: Metadata = {
  title: "Explore everything — Scripture Theory",
  description:
    "A directory of every page on Scripture Theory, covering the Bible, prayer, practices, courses, the library, the Church and your own walk. Start typing to filter the list.",
};

export default function ExplorePage() {
  return <ExploreDirectory />;
}
