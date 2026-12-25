import ar from "@/i18n/ar";
import { getListings, getProjects } from "@/lib/data";

/** Lower case, plain digits, and one spelling for the Arabic letters people type interchangeably. */
export const plain = (s: string) =>
  s.toLowerCase()
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .replace(/[\u064b-\u0652\u0640]/g, "")
    .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/[’‘]/g, "'").replace(/٫/g, ".").replace(/[٬,](?=\d{3})/g, "");

export interface Names { area: string | null; emirate: string | null; names: string[] }

let index: Promise<Names[]> | undefined;

/** Every area in the data with the ways people write it: "Al Reem Island", "Reem", "الريم". */
export const placeIndex = () => (index ??= build());

async function build(): Promise<Names[]> {
  const [listings, projects] = await Promise.all([getListings(), getProjects()]);
  const emirates = [...new Set([...listings, ...projects].map((x) => x.emirate))];
  const areas = [...new Set([...listings, ...projects].map((x) => x.area))].filter((a) => a && !emirates.includes(a));
  const list: Names[] = areas.map((area) => {
    const [short, long] = area.match(/^(\w+) \((.+)\)$/)?.slice(1) ?? [area];
    const arabic = ar.places[area];
    const names = [
      area, short, long, short.replace(/^al /i, ""), short.replace(/ islands?$/i, ""), short.replace(/^al | island$/gi, ""),
      short === "Palm Jumeirah" ? "the palm" : undefined, short === "Dubai Marina" ? "marina" : undefined, short === "Downtown Dubai" ? "downtown" : undefined,
      arabic, arabic?.replace(/^جزيرة /, ""), short === "Palm Jumeirah" ? "النخلة" : undefined, short === "Dubai Marina" ? "المارينا" : undefined,
    ];
    return { area, emirate: null, names: clean(names, emirates) };
  });
  return [...list, ...emirates.map((e) => ({ area: null, emirate: e, names: clean([e, ar.places[e], e === "Ras Al Khaimah" ? "rak" : undefined], []) }))];
}

/** Drops shortened names that mean something else on their own, such as "Dubai" from "Dubai Islands". */
const clean = (names: (string | undefined)[], emirates: string[]) =>
  [...new Set(names.filter((n): n is string => Boolean(n)).map(plain))].filter((n) => n.length > 2 && !emirates.some((e) => plain(e) === n));

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Pulls the places out of a sentence, longest name first, and returns what is left of it. */
export async function readPlaces(sentence: string) {
  let rest = ` ${plain(sentence)} `;
  const all = (await placeIndex()).flatMap((p) => p.names.map((name) => ({ ...p, name }))).sort((a, b) => b.name.length - a.name.length);
  const areas: string[] = [];
  let emirate: string | undefined;
  for (const p of all) {
    // Arabic joins "in", "and" and "for" to the front of the word.
    const at = new RegExp(`(^|[^\\p{L}\\d])(?:[وبفل]|ال|لل|بال)?${escape(p.name)}(?=$|[^\\p{L}\\d])`, "u");
    if (!at.test(rest)) continue;
    rest = rest.replace(at, "$1 ");
    if (p.area) { if (!areas.includes(p.area)) areas.push(p.area); } else emirate ??= p.emirate ?? undefined;
  }
  return { areas, emirate, rest };
}
