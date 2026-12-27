import { isTranslationId } from "@/data/bible/translations";
import { takeByAddress } from "@/lib/server/limits";
import { follow } from "@/lib/server/shared-reading";
import { readCode } from "@/lib/shared-reading";

export const dynamic = "force-dynamic";

/**
 * GET /api/reading/K7QPM/live?bible=TWIAS — a line held open to one phone.
 * It carries where the reading is and how many follow in each Bible. The
 * leader and the wall leave `bible` out, and are not counted.
 */
export async function GET(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const code = readCode((await params).code);
  if (!code) return new Response("No reading has that code.", { status: 404 });
  const named = new URL(req.url).searchParams.get("bible");
  const bible = named && isTranslationId(named) ? named : null;
  const text = new TextEncoder();
  let stop: (() => void) | null = null;
  let beat: ReturnType<typeof setInterval> | undefined;
  let gone = false;

  let push: ReadableStreamDefaultController<Uint8Array> | null = null;
  const end = () => {
    if (gone) return;
    gone = true;
    clearInterval(beat);
    stop?.();
    try { push?.close(); } catch {}
  };
  const write = (s: string) => {
    if (gone) return;
    try { push?.enqueue(text.encode(s)); } catch { end(); }
  };
  const stream = new ReadableStream<Uint8Array>({
    start(c) { push = c; write("retry: 2000\n\n"); },
    cancel: end,
  });
  let joined: Awaited<ReturnType<typeof follow>>;
  try {
    joined = await follow(code, { bible, end, send: (event, data) => write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`) });
  } catch {
    return new Response("Not reachable just now.", { status: 503 });
  }
  if (joined === "none") {
    await takeByAddress(req.headers, "wrong-reading-code", 60, 600);
    return new Response("No reading has that code.", { status: 404 });
  }
  if (joined === "full") return new Response("This reading is full.", { status: 503 });
  stop = joined;
  if (gone) stop();
  beat = setInterval(() => write(": still here\n\n"), 20_000);
  req.signal.addEventListener("abort", end);
  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store, no-transform", "X-Accel-Buffering": "no" },
  });
}
