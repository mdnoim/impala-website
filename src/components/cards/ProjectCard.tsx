import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/i18n";
import { href, type Locale } from "@/i18n/config";
import { fill, place } from "@/i18n/fill";
import { Price } from "@/components/ui/UiProvider";
import { mediaUrl } from "@/lib/data";
import { handover } from "@/lib/format";
import type { Project } from "@/lib/types";

/**
 * Each instalment drawn to scale, with the handover share last and outlined.
 * Only use it for projects whose final instalment is due at handover.
 */
function PlanBar({ plan, t }: { plan: number[]; t: Dictionary }) {
  const last = plan[plan.length - 1];
  return (
    <div>
      <div aria-hidden className="flex h-2 gap-[3px]">
        {plan.map((n, i) => (
          <span key={i} style={{ flexGrow: n }} className={`basis-0 rounded-full ${i === plan.length - 1 ? "border border-rose/70" : i === 0 ? "bg-clay" : "bg-rose"}`} />
        ))}
      </div>
      <p className="mt-2.5 text-[0.875rem] text-paper/80">{fill(t.offPlan.split, { a: 100 - last, b: last })}</p>
    </div>
  );
}

export function ProjectCard({ project: p, locale, t }: { project: Project; locale: Locale; t: Dictionary }) {
  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-palm-deep">
        <Image
          src={mediaUrl(p.image)}
          alt=""
          fill
          sizes="(min-width: 640px) 21rem, 80vw"
          quality={80}
          className="object-cover transition-transform duration-[1.2s] ease-out-soft group-hover:scale-[1.045]"
        />
        <span className="absolute start-3 top-3 rounded-full bg-paper/92 px-3.5 py-1.5 text-[0.8125rem] font-medium text-ink">
          {t.offPlan.status[p.status] ?? p.status}
        </span>
      </div>
      <div className="flex flex-1 flex-col px-1 pt-5">
        <h3 className="display text-[1.5rem] leading-[1.15] display-sm">
          <Link href={href(locale, `/projects/${p.slug}/`)} className="after:absolute after:inset-0 after:rounded-card">
            <bdi>{p.name}</bdi>
          </Link>
        </h3>
        <p className="mt-1.5 mb-5 text-[0.9375rem] text-paper/75"><bdi>{p.developer}</bdi> · {place(t, p.area)}</p>
        <dl className="mt-auto mb-5 grid grid-cols-[1.25fr_1fr] gap-3 border-t border-paper/20 pt-4">
          <div>
            <dt className="text-[0.8125rem] text-paper/70">{t.offPlan.from}</dt>
            <dd className="price mt-0.5 text-[1.25rem]"><Price aed={p.priceFrom} /></dd>
          </div>
          <div>
            <dt className="text-[0.8125rem] text-paper/70">{t.offPlan.handover}</dt>
            <dd className="price mt-0.5 text-[1.25rem]">{p.handover && handover(p.handover, locale)}</dd>
          </div>
        </dl>
        <PlanBar plan={p.paymentPlan} t={t} />
      </div>
    </article>
  );
}
