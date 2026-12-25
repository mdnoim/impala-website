import Image from "next/image";
import Link from "next/link";
import { href, type Locale } from "@/i18n/config";
import { mediaUrl } from "@/lib/media";
import type { Area } from "@/lib/types";

export function AreaCard({ area: a, meta, locale }: { area: Area; meta: string; locale: Locale }) {
  return (
    <article className="group relative">
      <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-sand">
        {a.image && <Image src={mediaUrl(a.image)} alt="" fill sizes="(min-width: 1024px) 27rem, (min-width: 640px) 46vw, 92vw" quality={80} className="object-cover transition-transform duration-[1.2s] ease-out-soft group-hover:scale-[1.045]" />}
      </div>
      <div className="px-1 pt-5">
        <h3 className="display display-sm text-[1.625rem]"><Link href={href(locale, `/areas/${a.slug}/`)} className="after:absolute after:inset-0 after:rounded-card">{locale === "ar" ? a.nameAr : a.name}</Link></h3>
        {a.note && <p className="mt-1.5 text-[0.9375rem] text-ink/80">{locale === "ar" ? a.noteAr : a.note}</p>}
        <p className="mt-2 text-[0.9375rem] text-muted">{meta}</p>
      </div>
    </article>
  );
}
