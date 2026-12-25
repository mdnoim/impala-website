import site from "@/data/site.json";
import { readPlaces } from "./places";
import type { Filters } from "./search";

/**
 * Reads a request without an AI model: areas, types, bedrooms, budgets and a few intentions, in English
 * and Arabic. Used when there is no API key, and when Claude can't be reached.
 */
export interface Reading {
  filters: Filters;
  /** Whether the sentence asked for anything searchable. */
  any: boolean;
  intent: "viewing" | "person" | "mortgage" | "hello" | "more" | "cheaper" | null;
  /** "the second one" is 1. */
  nth: number | null;
}

const B = "(?<![\\p{L}\\d])", E = "(?![\\p{L}\\d])";
const word = (s: string) => new RegExp(`${B}(?:${s})${E}`, "u");

const TYPES: [string, RegExp][] = [
  ["penthouse", word("penthouses?|(?:ال)?بنتهاوس")], ["townhouse", word("town ?houses?|(?:ال)?تاون ?هاوس")], ["duplex", word("duplex(?:es)?|(?:ال)?دوبلكس")],
  ["villa", word("villas?|(?:ال|لل)?(?:فيلا|فيلات|فلل|فله)")], ["office", word("offices?|(?:ال)?(?:مكتب|مكاتب)")], ["retail", word("retail|shops?|(?:ال)?(?:محل|محلات)")],
  ["apartment", word("apartments?|flats?|apts?|(?:ال|لل)?(?:شقه|شقق)")],
];
const NUMBERS = ["studio", "one", "two", "three", "four", "five", "six", "seven"];
const ARABIC = ["", "واحده", "", "ثلاث", "اربع", "خمس", "ست", "سبع"];

const UNIT = "(million|mil|mn|m|thousand|k|مليون|ملايين|الف|الاف)?";
const AED = "(?:aed|dhs?|dirhams?|درهم)?";
const AMOUNT = `(?:(\\$|usd|us\\$)\\s*)?${AED}\\s*(\\d+(?:\\.\\d+)?)\\s*${UNIT}${E}\\s*(?:(\\$|usd|dollars?|دولار)|${AED})`;

function amount([usd, n, unit, usd2]: (string | undefined)[], like?: string) {
  const u = unit ?? like ?? "";
  const v = Number(n) * (/^(m|مل)/.test(u) ? 1e6 : /^(k|th|ال)/.test(u) ? 1e3 : 1);
  return Math.round(usd || usd2 ? v * site.usdRate : v);
}

export async function read(sentence: string): Promise<Reading> {
  const { areas, emirate, rest } = await readPlaces(sentence);
  let s = rest;
  const f: Filters = {};
  if (areas.length) f.areas = areas;
  else if (emirate) f.emirate = emirate;

  // Bedrooms before prices, so "3 bed under 2" can't be read the wrong way round.
  const up = (x: string) => /\+|at least|or more|minimum|على الاقل|او اكثر|لا يقل/.test(x);
  if (word("studios?|(?:ال)?استوديو").test(s)) { f.beds = 0; f.type = "apartment"; }
  const beds = s.match(new RegExp(`((?:at least|minimum|لا يقل عن)\\s+)?${B}(\\d|${NUMBERS.slice(1).join("|")})\\s*(\\+|or more)?[\\s-]*(?:bed(?:room)?s?|br|bhk|b\\/r|غرف(?:ه)?)${E}(\\s*(?:or more|او اكثر|على الاقل))?`, "u"));
  const said = s.match(word(`(?:من )?(${ARABIC.filter(Boolean).join("|")}) غرف`));
  if (beds) { f.beds = Number(beds[2]) || NUMBERS.indexOf(beds[2]); f.bedsUp = up(beds[0]) || undefined; s = s.replace(beds[0], " "); }
  else if (/غرفت(?:ين|ان|ا )/.test(s)) f.beds = 2;
  else if (said) f.beds = ARABIC.indexOf(said[1]);
  else if (word("غرفه (?:نوم )?واحده|بغرفه|غرفه نوم").test(s)) f.beds = 1;
  const baths = s.match(new RegExp(`${B}(\\d)\\+?[\\s-]*(?:bath(?:room)?s?|حمام(?:ات)?)${E}`, "u"));
  if (baths) { f.baths = Number(baths[1]); s = s.replace(baths[0], " "); }
  const size = s.match(new RegExp(`${B}(\\d{3,5})\\+?\\s*(?:sq\\.? ?ft|sqft|square feet|قدم)`, "u"));
  if (size) { f.minSize = Number(size[1]); s = s.replace(size[0], " "); }

  f.type ??= TYPES.find(([, r]) => r.test(s))?.[0];

  const ready = word("ready(?: to move in| now)?|جاهز(?:ه)?").test(s);
  const by = s.match(new RegExp(`${B}(20[23]\\d)${E}`, "u"));
  if (by) { f.by = Number(by[1]); s = s.replace(by[0], " "); }

  if (word("rent(?:al|als|ing)?|lease|leasing|to let|tenant|(?:ال|لل)?ايجار|استئجار|استاجر|يوجر").test(s)) f.purpose = "rent";
  else if (f.by !== undefined || word("off[- ]?plan|handover|payment plans?|developers?|projects?|new launch(?:es)?|(?:على |علي )?(?:ال)?مخطط|مشروع|(?:ال)?مشاريع|تسليم").test(s)) f.purpose = "off-plan";
  else if (word("buy(?:ing)?|purchase|for sale|sale|own|(?:ال|لل)?بيع|شراء|اشتري|تملك").test(s)) f.purpose = "buy";
  if (ready) f.by = 0;

  s = s.replace(/(\d+)?\s*(?:مليون ونصف|million and a half)/gu, (_, n) => ` ${n ?? 1}.5 مليون `).replace(/نصف مليون|half a million/gu, "0.5 مليون");
  s = s.replace(/مليونين/g, "2 مليون").replace(/(?<!\d\s*)(?<!\d)مليون/gu, "1 مليون");
  const between = s.match(new RegExp(`${AMOUNT}\\s*(?:-|–|to|and|الي|و)\\s*${AMOUNT}`, "u"));
  const max = s.match(new RegExp(`(?:under|below|up to|max(?:imum)?|less than|within|budget(?: is| of)?|no more than|<|تحت|اقل من|حتي|بحد اقصي|لا (?:يتجاوز|يزيد عن)|ميزانيه|ميزانيتي)\\s*:?\\s*${AMOUNT}`, "u"));
  const min = s.match(new RegExp(`(?:over|above|more than|at least|from|min(?:imum)?|starting(?: at| from)?|>|فوق|اكثر من|ابتداء من)\\s*${AMOUNT}`, "u"));
  const enough = (n: number) => (n >= 10_000 ? n : undefined);
  if (between) { f.minPrice = enough(amount(between.slice(1, 5), between[7])); f.maxPrice = enough(amount(between.slice(5, 9))); }
  else if (max) f.maxPrice = enough(amount(max.slice(1, 5)));
  else if (min) f.minPrice = enough(amount(min.slice(1, 5)));
  else {
    const bare = s.match(new RegExp(AMOUNT, "u"));
    if (bare) f.maxPrice = enough(amount(bare.slice(1, 5)));
  }

  // Nobody buys at this level, so a small budget with no other clue means yearly rent.
  if (!f.purpose && f.maxPrice && f.maxPrice <= 400_000) f.purpose = "rent";

  if (word("cheapest|lowest|least expensive|الارخص|ارخص").test(s)) f.sort = "low";
  else if (word("most expensive|priciest|الاغلي|اغلي").test(s)) f.sort = "high";
  else if (word("biggest|largest|الاكبر|اكبر").test(s)) f.sort = "large";

  for (const k of Object.keys(f) as (keyof Filters)[]) if (f[k] === undefined) delete f[k];
  const order = [/\b(first|1st)\b|(?:ال)?اول(?:ي)?(?!\p{L})/u, /\b(second|2nd)\b|الثاني/u, /\b(third|3rd)\b|الثالث/u, /\b(fourth|4th|last)\b|الرابع/u];
  const nth = order.findIndex((r) => r.test(s));
  const intent =
    word("view(?:ing)?s?|visit|tour|see it|book|appointment|(?:ال|لل)?معاينه|زياره|موعد|احجز|حجز").test(s) ? "viewing"
    : word("agents?|advisors?|human|person|someone|whats ?app|call|speak|talk|contact|(?:ال)?واتساب|مستشار|اتصل|اتصال|اتحدث|التحدث|تواصل|شخص").test(s) ? "person"
    : word("mortgages?|loan|down ?payment|deposit|finance|interest rates?|(?:ال)?تمويل|قرض|(?:ال)?رهن|دفعه(?: اولي)?|الدفعه").test(s) ? "mortgage"
    : word("cheaper|lower price|less expensive|ارخص").test(s) && Object.keys(f).every((k) => k === "sort") ? "cheaper"
    : word("more|others?|next|else|(?:ال)?مزيد|غيرها|اخري").test(s) && !Object.keys(f).length ? "more"
    : word("hi|hello|hey|salam|help|thanks|thank you|مرحبا|اهلا|السلام|سلام|مساعده|شكرا").test(s) ? "hello" : null;
  return { filters: f, any: Object.keys(f).length > 0, intent, nth: nth < 0 ? null : nth };
}

/** Carries a conversation forward: "2 bed in Reem", then "under 2M", then "what about Yas?". */
export function merge(before: Filters, now: Filters): Filters {
  // Naming both a place and a home starts a new search. So does moving between buying and renting.
  const fresh = (now.areas || now.emirate) && (now.type || now.beds !== undefined);
  if (fresh || (now.purpose && before.purpose && now.purpose !== before.purpose && now.purpose !== "off-plan")) {
    return fresh ? { purpose: before.purpose, ...now } : { ...before, minPrice: undefined, maxPrice: undefined, by: undefined, sort: undefined, ...now };
  }
  const next = { ...before, ...now };
  if (now.areas) delete next.emirate;
  if (now.emirate) delete next.areas;
  if (now.beds !== undefined) next.bedsUp = now.bedsUp;
  if (now.maxPrice && !now.minPrice) delete next.minPrice;
  if (now.minPrice && !now.maxPrice) delete next.maxPrice;
  return next;
}
