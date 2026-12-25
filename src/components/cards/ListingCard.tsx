import { Bath, BedDouble, Maximize } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/i18n";
import { href, type Locale } from "@/i18n/config";
import { fill, homeTitle, place } from "@/i18n/fill";
import { SaveButton } from "@/components/ui/SaveButton";
import { Price } from "@/components/ui/UiProvider";
import { mediaUrl } from "@/lib/media";
import { number } from "@/lib/format";
import type { Home } from "@/lib/types";

export type HomeText = Pick<Dictionary, "listing" | "types" | "places">;

export function ListingCard({ listing: l, locale, t }: { listing: Home; locale: Locale; t: HomeText }) {
  const title = homeTitle(t, locale, l.beds, l.type);
  const where = [l.building, place(t, l.area)].filter(Boolean).join(locale === "ar" ? "، " : ", ");
  const name = fill(t.listing.alt, { title, place: where });
  const facts = [
    ...(l.beds ? [{ Icon: BedDouble, v: l.beds, u: l.beds === 1 ? t.listing.bed : t.listing.beds }] : []),
    ...(l.baths ? [{ Icon: Bath, v: l.baths, u: l.baths === 1 ? t.listing.bath : t.listing.baths }] : []),
    { Icon: Maximize, v: number(l.sizeSqft, locale), u: t.listing.sqft },
  ];
  return (
    <article className="group relative">
      <div className="relative aspect-[5/4] overflow-hidden rounded-card bg-sand">
        <Image
          src={mediaUrl(l.image)}
          alt={name}
          fill
          sizes="(min-width: 1024px) 27rem, (min-width: 640px) 46vw, 92vw"
          quality={80}
          className="object-cover transition-transform duration-[1.2s] ease-out-soft group-hover:scale-[1.045]"
        />
        <span className="absolute start-3 top-3 rounded-full bg-paper/92 px-3.5 py-1.5 text-[0.8125rem] font-medium">
          {l.purpose === "rent" ? t.listing.rent : l.offPlan ? t.listing.offPlan : t.listing.sale}
        </span>
      </div>
      <SaveButton id={l.id} save={fill(t.listing.save, { name })} unsave={fill(t.listing.unsave, { name })} />
      <div className="px-1 pt-5">
        <h3 className="text-[1.0625rem] font-medium">
          <Link href={href(locale, `/listing/${l.id}/`)} className="after:absolute after:inset-0 after:rounded-card">
            {title}
          </Link>
        </h3>
        <p className="mt-0.5 text-[0.9375rem] text-muted">{where}</p>
        <p className="price mt-3 text-[1.625rem] leading-tight">
          <Price aed={l.price} />
          {l.period && <span className="ms-1.5 font-sans text-[0.9375rem] tracking-normal text-muted">{t.listing.perYear}</span>}
        </p>
        <ul className="mt-3.5 flex flex-wrap gap-x-5 gap-y-1 border-t border-line pt-3.5 text-[0.875rem] text-ink/80">
          {facts.map(({ Icon, v, u }) => (
            <li key={u} className="flex items-center gap-1.5">
              <Icon aria-hidden className="size-4 text-clay" strokeWidth={1.6} />
              {v} {u}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
