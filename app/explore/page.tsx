import type { Metadata } from "next";
import ExploreDirectory from "@/components/ExploreDirectory";

export const metadata: Metadata = {
  title: "Explore everything — Scripture Theory",
  description:
    "Every page on Scripture Theory in one directory — the Bible, prayer, practices, courses, the library, the Church and your own walk. Filter as you type.",
};

export default function ExplorePage() {
  return <ExploreDirectory />;
}
