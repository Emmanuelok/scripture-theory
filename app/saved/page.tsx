import type { Metadata } from "next";
import SavedView from "@/components/SavedView";

export const metadata: Metadata = {
  title: "Saved — ScriptureID",
  description: "The pages and verses you have saved.",
  robots: { index: false },
};

export default function SavedPage() {
  return <SavedView />;
}
