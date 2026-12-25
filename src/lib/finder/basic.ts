import { dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { fill, onIsland, place } from "@/i18n/fill";
import { getListings, getProjects } from "@/lib/data";
import { price } from "@/lib/format";
import site from "@/data/site.json";
import { fromPage, lastShown, SHOWN, showCalculator, showHandoff, showResult, showViewing, type Emit } from "./actions";
import { merge, read } from "./read";
import { cost, find, search, type Filters, type Item } from "./search";
import type { ChatMessage } from "./types";

/** Repeats the request back in words, so a visitor can see what was understood. */
function describe(f: Filters, locale: Locale) {
  const t = dictionary(locale), b = t.chat.basic, ar = locale === "ar", comma = ar ? "، " : ", ";
  const aed = (n: number) => price(n, "AED", site.usdRate, locale);
  const size = f.beds === 0 ? b.studio : f.beds ? fill(f.bedsUp ? b.bedUp : b.bed, { n: f.beds }) : null;
  const type = f.type && f.beds !== 0 ? t.types[f.type] : null, purpose = f.purpose && b.purpose[f.purpose];
  const where = f.areas?.length ? f.areas : f.emirate ? [f.emirate] : [];
  const at = where.length ? onIsland(fill(b.in, { place: where.map((a) => place(t, a)).join(comma) }), where[0]) : null;
  const first = ar ? [type ?? (size ? null : b.homes), size].filter(Boolean).join(comma) : [f.purpose === "off-plan" && purpose, size, type ?? (f.beds === 0 ? null : b.homes)].filter(Boolean).join(" ");
  return [
    [first, (ar || f.purpose !== "off-plan") && purpose, at].filter(Boolean).join(" "),
    f.minPrice && fill(b.from, { price: aed(f.minPrice) }), f.maxPrice && fill(b.to, { price: aed(f.maxPrice) }),
    f.baths && fill(b.baths, { n: f.baths }), f.minSize && fill(b.size, { n: f.minSize }),
    f.by !== undefined && (f.by === 0 ? b.ready : fill(b.by, { y: f.by })),
  ].filter(Boolean).join(comma);
}

/** Answers without an AI model: reads the words, runs the same search and says plainly what it did. */
export async function answerBasic(messages: ChatMessage[], site: Locale, emit: Emit) {
  const users = messages.filter((m) => m.role === "user");
  const last = users[users.length - 1];
  // Replies in the language of the question; cards and links stay in the language of the page.
  const locale: Locale = /[\u0600-\u06ff]/.test(last.text) ? "ar" : /[a-z]/i.test(last.text) ? "en" : site;
  const b = dictionary(locale).chat.basic;
  const say = (text: string) => emit({ type: "text", text });

  let before: Filters = {};
  const readings = [];
  for (const m of users) readings.push(await read(m.text));
  for (const r of readings.slice(0, -1)) if (r.any && !["viewing", "person", "mortgage"].includes(r.intent ?? "")) before = merge(before, r.filters);
  const now = readings[readings.length - 1];
  const shown = lastShown(messages)?.shown ?? [];
  const wanted = Object.keys(before).length > 0;

  if (now.intent === "person") {
    say(b.person);
    return showHandoff([b.message, wanted && fill(b.looking, { what: describe(before, locale) })].filter(Boolean).join("\n"), emit);
  }
  if (now.intent === "mortgage") {
    say(b.mortgage);
    return showCalculator(site, emit);
  }
  if (now.intent === "viewing") {
    const named = now.nth === null ? await nameIn(last.text) : null;
    const item = named ?? (now.nth !== null && shown.length ? await find(shown[Math.min(now.nth, shown.length - 1)]) : shown.length === 1 ? await find(shown[0]) : await fromPage(last.page));
    if (item) { say(b.view); return showViewing(item, {}, site, emit); }
    if (shown.length) return say(b.which);
    if (!now.any) return say(b.noHome);
  }

  if (now.intent === "cheaper" && wanted && shown.length) {
    const prices = (await Promise.all(shown.map(find))).filter((i) => i !== null).map(cost);
    const f: Filters = { ...before, maxPrice: Math.max(1, Math.min(...prices) - 1), minPrice: undefined, sort: "high" };
    const result = await search(f);
    if (!result.items.length || result.relaxed.length) return say(b.cheapest);
    return tell(result.items.length, f, await showResult(result, f, site, emit));
  }
  if (now.intent === "more" && wanted) {
    const exclude = messages.flatMap((m) => (m.role === "assistant" ? (m.shown ?? []) : []));
    const result = await search({ ...before, exclude });
    if (!result.items.length || result.relaxed.length) { say(b.noMore); return showHandoff([b.message, fill(b.looking, { what: describe(before, locale) })].join("\n"), emit); }
    return tell(result.items.length, before, await showResult(result, before, site, emit));
  }
  if (!now.any) {
    const named = await nameIn(last.text);
    if (named) return tell(1, {}, await showResult({ items: [named], relaxed: [] }, {}, site, emit), named);
    return say(now.intent === "hello" ? b.hello : b.unsure);
  }

  const f = merge(before, now.filters);
  const result = await search(f);
  if (!result.items.length) {
    say(fill(b.none, { what: describe(f, locale) }));
    return showHandoff([b.message, fill(b.looking, { what: describe(f, locale) })].join("\n"), emit);
  }
  if (result.relaxed.length) {
    say(fill(result.relaxed.length > 2 ? b.closest : b.near, { what: describe(f, locale), why: new Intl.ListFormat(locale, { type: "disjunction" }).format(result.relaxed.map((r) => b.why[r])) }));
    await showResult(result, f, site, emit);
    return;
  }
  return tell(result.items.length, f, await showResult(result, f, site, emit));

  function tell(n: number, g: Filters, items: Item[], named?: Item) {
    const what = named ? (named.kind === "home" ? named.home.building : named.project.name) : describe(g, locale);
    say(fill(n === 1 ? b.found.one : n <= SHOWN ? b.found.all : b.found.many, { n, k: items.length, what }));
  }
}

/** A project or building the visitor mentioned by name. */
async function nameIn(text: string): Promise<Item | null> {
  const s = text.toLowerCase();
  const names = [
    ...(await getProjects()).map((p) => ({ name: p.name, ref: `project:${p.slug}` })),
    ...(await getListings()).filter((l) => l.building).map((l) => ({ name: l.building, ref: `home:${l.id}` })),
  ].filter((x) => x.name.length > 4).sort((a, b) => b.name.length - a.name.length);
  const hit = names.find((x) => s.includes(x.name.toLowerCase()));
  return hit ? find(hit.ref) : null;
}
