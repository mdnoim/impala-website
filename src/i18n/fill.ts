import type { Dictionary } from "./en";
import type { Locale } from "./config";

/** fill("Show {n} homes", { n: 4 }) */
export const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ""));

/** English says "on" an island: "Homes in Saadiyat Island" becomes "Homes on Saadiyat Island". */
export const onIsland = (text: string, area: string) => (/ Island$|^Palm /.test(area) ? text.replace(/\bin$/, "on").replace(`in ${area}`, `on ${area}`) : text);

export const place = (t: Pick<Dictionary, "places">, name: string) => t.places[name] ?? name;

/** "4-bed penthouse", "Studio apartment"; Arabic needs its own number agreement. */
export function homeTitle(t: Pick<Dictionary, "types" | "listing">, locale: Locale, beds: number, type: string) {
  const name = t.types[type] ?? type;
  if (beds === 0) return fill(t.listing.studio, { type: name });
  if (locale === "ar" && beds <= 2) return `${name} · ${beds === 1 ? "غرفة نوم" : "غرفتا نوم"}`;
  return fill(t.listing.title, { beds, type: name });
}

/** Arabic counts three to ten in the plural and eleven upwards in the singular. */
export const minutesRead = (t: Pick<Dictionary, "insights">, locale: Locale, n: number) =>
  locale === "ar" && n > 10 ? `${n} دقيقة قراءة` : fill(t.insights.minutes, { n });
