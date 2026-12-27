import type { Metadata } from "next";
import ExploreDirectory from "@/components/ExploreDirectory";

export const metadata: Metadata = {
  title: "Every page — ScriptureID",
  description: "A list of every page on ScriptureID.",
};

export default function ExplorePage() {
  return <ExploreDirectory />;
}
