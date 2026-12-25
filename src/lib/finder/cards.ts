import site from "@/data/site.json";
import { dictionary } from "@/i18n";
import { href, type Locale } from "@/i18n/config";
import { fill, homeTitle, place } from "@/i18n/fill";
import { getAgents } from "@/lib/data";
import { handover, number } from "@/lib/format";
import type { Item } from "./search";
import type { Card } from "./types";

/** Everything the panel needs to draw one result, already in the visitor's language. */
export async function toCard(i: Item, locale: Locale, beds?: number): Promise<Card> {
  const t = dictionary(locale), ar = locale === "ar", comma = ar ? "، " : ", ";
  if (i.kind === "home") {
    const h = i.home, agent = (await getAgents()).find((a) => a.slug === h.agent);
    const title = homeTitle(t, locale, h.beds, h.type), area = place(t, h.area);
    return {
      ref: i.ref, title, place: [h.building, area].filter(Boolean).join(comma), image: h.images[0], price: h.price, prefix: null, suffix: h.period ? t.listing.perYear : null,
      facts: [...(h.baths ? [`${h.baths} ${h.baths === 1 ? t.listing.bath : t.listing.baths}`] : []), `${number(h.sizeSqft, locale)} ${t.listing.sqft}`],
      path: href(locale, `/listing/${h.id}/`), subject: [title, h.building, area].filter(Boolean).join(comma),
      advisor: agent ? { name: ar ? agent.nameAr : agent.name, phone: agent.phone } : { name: ar ? "امبالا" : "Impala", phone: site.whatsapp },
    };
  }
  const p = i.project, x = t.project;
  const size = beds === 0 ? x.studio : fill(x.bed, { n: beds ?? "" });
  return {
    ref: i.ref, title: p.name, place: [p.developer, place(t, p.area || p.emirate)].join(" · "), image: p.image, price: i.bedFrom ?? p.priceFrom,
    prefix: i.bedFrom !== null && beds !== undefined ? fill(t.chat.sizeFrom, { size }) : t.offPlan.from, suffix: null,
    facts: [p.ready ? x.readyNow : p.handover ? fill(t.chat.handover, { date: handover(p.handover, locale) }) : null].filter((f) => f !== null),
    path: href(locale, `/projects/${p.slug}/`), subject: fill(x.subject, { name: p.name, developer: p.developer }),
    advisor: { name: ar ? "امبالا" : "Impala", phone: site.whatsapp },
  };
}
