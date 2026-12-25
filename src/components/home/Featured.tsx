import type { Dictionary } from "@/i18n";
import { href, type Locale } from "@/i18n/config";
import { fill } from "@/i18n/fill";
import { ListingCard } from "@/components/cards/ListingCard";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { Reveal } from "@/components/ui/Motion";
import type { Listing } from "@/lib/types";

export function Featured({ listings, counts, locale, t }: { listings: Listing[]; counts: { sale: number; rent: number }; locale: Locale; t: Dictionary }) {
  return (
    <section className="shell pt-18 pb-18 lg:pt-32 lg:pb-32">
      <Reveal className="grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-end">
        <AccentHeading text={t.featured.h2} />
        <p className="max-w-[38ch] text-lg text-muted lg:justify-self-end">{t.featured.text}</p>
      </Reveal>
      {/* Phones swipe through the homes. On wide screens the middle column hangs lower, so the grid reads as a spread, not a table. */}
      <ul className="scrollbar-none -mx-5 mt-10 flex snap-x snap-mandatory scroll-ps-5 gap-4 overflow-x-auto px-5 sm:mx-0 sm:mt-12 sm:grid sm:grid-cols-2 sm:gap-x-7 sm:gap-y-14 sm:overflow-visible sm:px-0 lg:mt-16 lg:grid-cols-3 lg:pb-14">
        {listings.map((l, i) => (
          <Reveal as="li" key={l.id} delay={(i % 3) * 0.08} className={`w-[82vw] shrink-0 snap-start sm:w-auto ${i % 3 === 1 ? "lg:mt-14 lg:-mb-14" : ""}`}>
            <ListingCard listing={l} locale={locale} t={t} />
          </Reveal>
        ))}
      </ul>
      <div className="mt-10 flex flex-wrap gap-3">
        <ArrowLink href={href(locale, "/buy/")}>{fill(t.featured.buy, { n: counts.sale })}</ArrowLink>
        <ArrowLink href={href(locale, "/rent/")}>{fill(t.featured.rent, { n: counts.rent })}</ArrowLink>
      </div>
    </section>
  );
}
