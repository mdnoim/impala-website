import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/i18n";
import { href, type Locale } from "@/i18n/config";
import { fill, place } from "@/i18n/fill";
import { handover } from "@/lib/format";
import { mediaUrl } from "@/lib/media";
import type { Project } from "@/lib/types";

/** "36-50" and "200+" are millions of dirhams. */
export function bandLabel(band: string, t: Pick<Dictionary, "prime">) {
  const [a, b] = band.replace("+", "").split("-");
  return b ? fill(t.prime.band, { a, b }) : fill(t.prime.bandFrom, { a });
}

/** Prime homes are shown by price band, as the private office publishes them. */
export function PrimeCard({ project: p, locale, t }: { project: Project; locale: Locale; t: Pick<Dictionary, "prime" | "offPlan" | "project" | "places"> }) {
  const x = t.prime, d = p.prime!;
  const facts = [
    d.residences && (d.residences === 1 ? x.residences.one : fill(x.residences.many, { n: d.residences })),
    d.sizes && fill(x.sizes, { n: d.sizes.replace(/\s*sq\s?ft\s*/i, "") }),
    p.ready ? t.project.readyNow : p.handover && `${t.offPlan.handover}: ${handover(p.handover, locale)}`,
  ].filter(Boolean);
  return (
    <article className="group relative">
      <div className="relative aspect-[4/3] overflow-hidden rounded-panel bg-sand">
        <Image src={mediaUrl(p.image)} alt="" fill sizes="(min-width: 640px) 46vw, 92vw" quality={80} className="object-cover transition-transform duration-[1.4s] ease-out-soft group-hover:scale-[1.04]" />
      </div>
      <div className="px-1 pt-6">
        <h3 className="display display-sm text-[clamp(1.6rem,1.2rem+1.4vw,2.25rem)] leading-[1.12]">
          <Link href={href(locale, `/projects/${p.slug}/`)} className="after:absolute after:inset-0 after:rounded-panel"><bdi>{p.name}</bdi></Link>
        </h3>
        <p className="mt-1.5 text-muted">{[p.area, p.emirate].filter((v, i, l) => v && l.indexOf(v) === i).map((v) => place(t, v)).join(locale === "ar" ? "، " : ", ")}</p>
        {d.band && <p className="price mt-4 text-[1.375rem]">{bandLabel(d.band, t)}</p>}
        <p className="mt-1.5 text-[0.9375rem] text-ink/80">{facts.join(" · ")}</p>
        {d.traits.length > 0 && <p className="mt-3 text-[0.9375rem] text-muted">{d.traits.map((v) => x.traits[v]).filter(Boolean).join(locale === "ar" ? "، " : ", ")}</p>}
      </div>
    </article>
  );
}
