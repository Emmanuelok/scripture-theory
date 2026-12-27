import { readData } from "@/lib/server/bible/store";
import { answer } from "@/lib/server/bible/http";

/** GET /api/bible/family — everyone in the Bible with their parents and marriages, for finding people and how they are related. */
export async function GET(req: Request) {
  return answer(req, ["BSB"], () => readData("study/family"), { tag: "family-1" });
}
