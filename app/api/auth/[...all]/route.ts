import { NextResponse } from "next/server";
import { getAuth } from "@/lib/server/auth";

// Better Auth's endpoints: email links, Google, sessions, sign-out.
export const dynamic = "force-dynamic";

async function handle(req: Request) {
  const auth = getAuth();
  if (!auth) return NextResponse.json({ error: "Sign-in isn't switched on yet." }, { status: 404 });
  return auth.handler(req);
}

export const GET = handle;
export const POST = handle;
