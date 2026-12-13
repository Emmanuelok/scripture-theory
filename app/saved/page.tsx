import type { Metadata } from "next";
import SavedView from "@/components/SavedView";

export const metadata: Metadata = {
  title: "Saved — Scripture Theory",
  description: "The pages, passages and practices you have kept for later, all stored on this device.",
  robots: { index: false },
};

export default function SavedPage() {
  return <SavedView />;
}
