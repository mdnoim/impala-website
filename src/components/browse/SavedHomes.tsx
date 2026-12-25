"use client";

import type { Dictionary } from "@/i18n";
import { href, type Locale } from "@/i18n/config";
import { ListingCard } from "@/components/cards/ListingCard";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { WhatsAppLink } from "@/components/ui/Button";
import { useUi } from "@/components/ui/UiProvider";
import { homeTitle, place } from "@/i18n/fill";
import { whatsapp } from "@/lib/format";
import type { Home } from "@/lib/types";

export function SavedHomes({ homes, site, phone, locale, t }: { homes: Home[]; site: string; phone: string; locale: Locale; t: Pick<Dictionary, "savedPage" | "listing" | "types" | "places"> }) {
  const { saved } = useUi();
  const s = t.savedPage;
  const list = saved.map((id) => homes.find((h) => h.id === id)).filter((h): h is Home => Boolean(h));
  if (!list.length) return (
    <div className="shell pb-28">
      <div className="rounded-panel border border-line px-6 py-16 text-center">
        <h2 className="display display-sm text-[1.75rem]">{s.empty}</h2>
        <p className="mx-auto mt-3 mb-7 max-w-[44ch] text-muted">{s.emptyText}</p>
        <ArrowLink href={href(locale, "/buy/")}>{s.browse}</ArrowLink>
      </div>
    </div>
  );
  const text = [s.message, ...list.map((h) => `${homeTitle(t, locale, h.beds, h.type)}${locale === "ar" ? "،" : ","} ${h.building || place(t, h.area)}: ${site}${href(locale, `/listing/${h.id}/`)}`)].join("\n");
  return (
    <div className="shell pb-18 lg:pb-28">
      <WhatsAppLink href={whatsapp(phone, text)}>{s.send}</WhatsAppLink>
      <h2 className="sr-only">{s.title}</h2>
      <ul className="mt-10 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{list.map((h) => <li key={h.id}><ListingCard listing={h} locale={locale} t={t} /></li>)}</ul>
    </div>
  );
}
