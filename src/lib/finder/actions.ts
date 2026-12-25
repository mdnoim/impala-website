import site from "@/data/site.json";
import { dictionary } from "@/i18n";
import { href, type Locale } from "@/i18n/config";
import { toCard } from "./cards";
import { find, listPath, type Filters, type Item, type Result } from "./search";
import type { ChatEvent, ChatMessage, ViewingPreset } from "./types";

export type Emit = (event: ChatEvent) => void;

/** How many homes one reply shows. */
export const SHOWN = 3;

/** The things a reply can put on screen, whoever is writing it. Cards only ever come from the data. */
export async function showResult(result: Result, f: Filters, locale: Locale, emit: Emit) {
  const items = result.items.slice(0, SHOWN);
  const more = result.items.length > SHOWN && !result.relaxed.length ? listPath(f, result.items) : null;
  emit({ type: "cards", cards: await Promise.all(items.map((i) => toCard(i, locale, f.beds))), more: more && href(locale, more) });
  return items;
}

export async function showViewing(item: Item, preset: ViewingPreset, locale: Locale, emit: Emit) {
  emit({ type: "viewing", card: await toCard(item, locale), preset });
}

export function showHandoff(text: string, emit: Emit) {
  emit({ type: "handoff", phone: site.whatsapp, text });
}

export function showCalculator(locale: Locale, emit: Emit) {
  emit({ type: "link", label: dictionary(locale).chat.calculator, path: href(locale, "/mortgages/") });
}

/** The home or project whose page the visitor is on, if any. */
export async function fromPage(page: string | undefined) {
  const m = page?.match(/^(?:\/ar)?\/(listing|projects)\/([\w-]+)\/?$/);
  return m ? find(`${m[1] === "listing" ? "home" : "project"}:${m[2]}`) : null;
}

export const lastShown = (messages: ChatMessage[]) => messages.findLast((m) => m.role === "assistant" && m.shown?.length) as { shown: string[] } | undefined;
