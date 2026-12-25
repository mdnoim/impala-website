import { z } from "zod";
import { answerBasic } from "@/lib/finder/basic";
import { answerClaude, hasKey, reason, Refused } from "@/lib/finder/claude";
import { showHandoff } from "@/lib/finder/actions";
import { LIMITS, type ChatEvent, type ChatMessage } from "@/lib/finder/types";
import { dictionary } from "@/i18n";
import { isLocale, type Locale } from "@/i18n/config";

export const maxDuration = 60;

const Body = z.object({
  locale: z.string().refine(isLocale),
  messages: z.array(z.discriminatedUnion("role", [
    z.object({ role: z.literal("user"), text: z.string().trim().min(1).max(LIMITS.chars), page: z.string().max(200).optional() }),
    z.object({ role: z.literal("assistant"), text: z.string().max(4000), shown: z.array(z.string().max(120)).max(6).optional() }),
  ])).min(1).max(LIMITS.messages),
});

/**
 * Slows down anyone sending too much. The count lives in this server instance, so it is a first line
 * only: a spend limit on the API key and a firewall rule are the real ceiling (see README).
 */
const WINDOW = 10 * 60_000, MAX = 30;
const visits = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now(), recent = (visits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (visits.size > 5000) visits.clear();
  visits.set(ip, [...recent, now]);
  return recent.length >= MAX;
}

export async function POST(request: Request) {
  const from = request.headers.get("sec-fetch-site");
  if (from && from !== "same-origin") return Response.json({ error: "forbidden" }, { status: 403 });
  if (tooMany(request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown")) return Response.json({ error: "busy" }, { status: 429 });

  const raw = await request.text();
  if (raw.length > 100_000) return Response.json({ error: "too long" }, { status: 413 });
  let json: unknown;
  try { json = JSON.parse(raw); } catch { return Response.json({ error: "bad request" }, { status: 400 }); }
  const body = Body.safeParse(json);
  if (!body.success || body.data.messages.at(-1)?.role !== "user") return Response.json({ error: "bad request" }, { status: 400 });

  const messages: ChatMessage[] = body.data.messages, locale = body.data.locale as Locale;
  const encoder = new TextEncoder(), stop = new AbortController();
  request.signal.addEventListener("abort", () => stop.abort());

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let sent = false;
      const write = (e: ChatEvent) => { if (!stop.signal.aborted) controller.enqueue(encoder.encode(`${JSON.stringify(e)}\n`)); };
      const emit = (e: ChatEvent) => { sent = true; write(e); };
      const basic = async (mode: "demo" | "down") => { write({ type: "mode", mode }); await answerBasic(messages, locale, emit); };
      try {
        if (!hasKey()) await basic("demo");
        else {
          try {
            write({ type: "mode", mode: "ai" });
            await answerClaude(messages, locale, emit, stop.signal);
          } catch (e) {
            if (stop.signal.aborted) return;
            console.error("Chat:", reason(e));
            if (e instanceof Refused) {
              emit({ type: "text", text: `${sent ? "\n\n" : ""}${dictionary(locale).chat.cannot}` });
              showHandoff(dictionary(locale).chat.basic.message, emit);
            } else if (sent) write({ type: "error" }); // it broke off part way
            else await basic("down"); // nothing on screen yet, so the keyword search can still answer
          }
        }
      } catch (e) {
        console.error("Chat:", reason(e));
        write({ type: "error" });
      } finally {
        try { controller.close(); } catch {} // already cancelled by the browser
      }
    },
    cancel: () => stop.abort(),
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}
