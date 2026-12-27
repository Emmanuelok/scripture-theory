import { notFound } from "next/navigation";
import ReadingRoom from "@/components/reading/ReadingRoom";
import { readCode } from "@/lib/shared-reading";

export const metadata = { title: "A Reading in Every Tongue — ScriptureID", robots: { index: false } };

export default async function ReadingRoomPage({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<{ wall?: string }> }) {
  const code = readCode((await params).code);
  if (!code) notFound();
  return <ReadingRoom code={code} wall={(await searchParams).wall === "1"} />;
}
