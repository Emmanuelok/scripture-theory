import { Suspense } from "react";
import InTheBible from "@/components/InTheBible";

export const metadata = {
  title: "Is it in the Bible? | ScriptureID",
  description: "Type a saying and see whether it is in the Bible, where it stands, and what the Bible says.",
};

export default function InTheBiblePage() {
  return <Suspense fallback={<div className="min-h-[40rem]" />}><InTheBible /></Suspense>;
}
