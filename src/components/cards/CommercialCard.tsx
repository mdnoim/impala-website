import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/i18n";
import { href, type Locale } from "@/i18n/config";
import { fill, place } from "@/i18n/fill";
import { Price } from "@/components/ui/UiProvider";
import { handover, number } from "@/lib/format";
import { mediaUrl } from "@/lib/media";
import type { Project } from "@/lib/types";

export function CommercialCard({ project: p, locale, t }: { project: Project; locale: Locale; t: Pick<Dictionary, "commercial" | "offPlan" | "project" | "places"> }) {
  const c = t.commercial;
  const units = (["office", "retail"] as const).flatMap((k) => (p.commercial?.units[k] ? [{ k, ...p.commercial.units[k]! }] : []));
  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-[5/4] overflow-hidden rounded-card bg-sand">
        <Image src={mediaUrl(p.image)} alt="" fill sizes="(min-width: 1024px) 27rem, (min-width: 640px) 46vw, 92vw" quality={80} className="object-cover transition-transform duration-[1.2s] ease-out-soft group-hover:scale-[1.045]" />
        <span className="absolute start-3 top-3 rounded-full bg-paper/92 px-3.5 py-1.5 text-[0.8125rem] font-medium">
          {p.ready ? t.project.readyNow : p.handover ? `${t.offPlan.handover}: ${handover(p.handover, locale)}` : (t.offPlan.status[p.status] ?? p.status)}
        </span>
      </div>
      <div className="flex flex-1 flex-col px-1 pt-5">
        <h3 className="display display-sm text-[1.5rem] leading-[1.15]">
          <Link href={href(locale, `/projects/${p.slug}/`)} className="after:absolute after:inset-0 after:rounded-card"><bdi>{p.name}</bdi></Link>
        </h3>
        <p className="mt-1.5 text-[0.9375rem] text-muted"><bdi>{p.developer}</bdi> · {[p.area, p.emirate].filter((x, i, a) => x && a.indexOf(x) === i).map((x) => place(t, x)).join(locale === "ar" ? "، " : ", ")}</p>
        <ul className="mt-5 border-t border-line">
          {units.length ? units.map((u) => (
            <li key={u.k} className="flex items-baseline justify-between gap-4 border-b border-line py-3">
              <span>
                <span className="block font-medium">{u.count === 1 ? c[u.k].one : fill(c[u.k].many, { n: number(u.count, locale) })}</span>
                <span className="text-[0.875rem] text-muted">{u.size[0] === u.size[1] ? fill(c.sizeOne, { a: number(u.size[0], locale) }) : fill(c.sizeRange, { a: number(u.size[0], locale), b: number(u.size[1], locale) })}</span>
              </span>
              <span className="text-end"><span className="block text-[0.8125rem] text-muted">{t.offPlan.from}</span><span className="price text-[1.125rem]"><Price aed={u.from} /></span></span>
            </li>
          )) : (
            <li className="flex items-baseline justify-between gap-4 py-3"><span className="text-[0.875rem] text-muted">{t.offPlan.from}</span><span className="price text-[1.125rem]"><Price aed={p.priceFrom} /></span></li>
          )}
        </ul>
      </div>
    </article>
  );
}
