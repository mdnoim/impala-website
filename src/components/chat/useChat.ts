import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import { LIMITS, type Card, type ChatEvent, type ChatMessage, type Mode, type ViewingPreset } from "@/lib/finder/types";

export type Turn =
  | { id: number; role: "user"; text: string; page: string }
  | {
      id: number; role: "assistant"; text: string; busy: boolean; problem?: "failed" | "busy";
      cards: Card[]; more: string | null; links: { label: string; path: string }[];
      viewing?: { card: Card; preset: ViewingPreset }; handoff?: { phone: string; text: string };
    };
type Reply = Extract<Turn, { role: "assistant" }>;

function apply(r: Reply, e: ChatEvent): Reply {
  switch (e.type) {
    case "text": return { ...r, text: r.text + e.text };
    case "cards": return { ...r, cards: e.cards, more: e.more };
    case "link": return { ...r, links: [...r.links.filter((l) => l.path !== e.path), { label: e.label, path: e.path }] };
    case "viewing": return { ...r, viewing: { card: e.card, preset: e.preset } };
    case "handoff": return { ...r, handoff: { phone: e.phone, text: e.text } };
    case "error": return { ...r, problem: "failed" };
    default: return r;
  }
}

/** What the server needs to carry on: the words, and which homes were on screen. */
function pack(turns: Turn[]): ChatMessage[] {
  const all = turns.flatMap((t): ChatMessage[] => t.role === "user" ? [{ role: "user", text: t.text, page: t.page }]
    : t.text || t.cards.length ? [{ role: "assistant", text: t.text.slice(0, 4000), shown: t.cards.length ? t.cards.map((c) => c.ref) : t.viewing && [t.viewing.card.ref] }] : []);
  const recent = all.slice(-LIMITS.messages);
  return recent.slice(recent.findIndex((m) => m.role === "user"));
}

export function useChat(locale: Locale) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [mode, setMode] = useState<Mode | null>(null);
  const request = useRef<AbortController | null>(null);
  const id = useRef(0);
  const latest = useRef<Turn[]>([]);
  useEffect(() => { latest.current = turns; }, [turns]);
  useEffect(() => () => request.current?.abort(), []);

  const send = useCallback(async (text: string) => {
    request.current?.abort();
    const abort = (request.current = new AbortController());
    const user: Turn = { id: ++id.current, role: "user", text: text.slice(0, LIMITS.chars), page: window.location.pathname };
    let reply: Reply = { id: ++id.current, role: "assistant", text: "", busy: true, cards: [], more: null, links: [] };
    const show = (next: Reply) => { reply = next; setTurns((all) => all.map((t) => (t.id === next.id ? next : t))); };
    const messages = pack([...latest.current, user]);
    setTurns((all) => [...all.map((t) => (t.role === "assistant" && t.busy ? { ...t, busy: false } : t)), user, reply]);

    try {
      const res = await fetch("/api/chat/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ locale, messages }), signal: abort.signal });
      if (!res.ok || !res.body) return show({ ...reply, busy: false, problem: res.status === 429 ? "busy" : "failed" });
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let rest = "";
      for (;;) {
        const { done, value } = await reader.read();
        const lines = (rest + (value ?? "")).split("\n");
        rest = lines.pop() ?? "";
        let next = reply;
        for (const line of lines) {
          const event = JSON.parse(line) as ChatEvent;
          if (event.type === "mode") setMode(event.mode);
          else next = apply(next, event);
        }
        if (next !== reply) show(next);
        if (done) break;
      }
      const empty = !reply.text && !reply.cards.length && !reply.viewing && !reply.handoff;
      show({ ...reply, busy: false, problem: reply.problem ?? (empty ? "failed" : undefined) });
    } catch {
      show({ ...reply, busy: false, problem: abort.signal.aborted ? undefined : "failed" });
    }
  }, [locale]);

  const stop = useCallback(() => request.current?.abort(), []);
  const reset = useCallback(() => { request.current?.abort(); setTurns([]); }, []);
  return { turns, mode, send, stop, reset };
}
