/** What travels between /api/chat and the chat panel. Safe to import in the browser. */

export interface Card {
  /** "home:16928746" or "project:sei-saadiyat". */
  ref: string;
  title: string;
  place: string;
  image: string;
  price: number;
  /** "From", or "3 bed from" when the visitor asked for a size. */
  prefix: string | null;
  suffix: string | null;
  facts: string[];
  path: string;
  /** How the home is named in a WhatsApp message. */
  subject: string;
  advisor: { name: string; phone: string };
}

export interface ViewingPreset { day?: string; time?: number; name?: string }

/** demo: no API key. down: there is a key but Claude couldn't be reached. Both use the keyword search. */
export type Mode = "ai" | "demo" | "down";

/** One line of the response stream. */
export type ChatEvent =
  | { type: "mode"; mode: Mode }
  | { type: "text"; text: string }
  /** Replaces any cards already shown for this reply. */
  | { type: "cards"; cards: Card[]; more: string | null }
  | { type: "viewing"; card: Card; preset: ViewingPreset }
  | { type: "link"; label: string; path: string }
  | { type: "handoff"; phone: string; text: string }
  | { type: "error" };

/** What the browser sends back on each turn. `shown` holds card refs, `page` the page the visitor was on. */
export type ChatMessage = { role: "user"; text: string; page?: string } | { role: "assistant"; text: string; shown?: string[] };

export const LIMITS = { messages: 20, chars: 600 };
