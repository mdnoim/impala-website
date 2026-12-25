import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/i18n";
import { href, type Locale } from "@/i18n/config";
import { fill, place } from "@/i18n/fill";
import { Price } from "@/components/ui/UiProvider";
import { handover } from "@/lib/format";
import { mediaUrl } from "@/lib/media";
import type { Project } from "@/lib/types";

export type ProjectText = Pick<Dictionary, "offPlan" | "project" | "places">;

/** The payment plan drawn to scale: before handover, at handover, and after it when the developer allows. */
function PlanBar({ split, t, dark }: { split: number[]; t: ProjectText; dark: boolean }) {
  const [before, at, after] = split;
  const fills = dark ? ["bg-clay", "border border-rose/70", "bg-rose/60"] : ["bg-clay", "border border-ink/45", "bg-rose"];
  const words = after ? [before && `${before}% ${t.project.phases.before}`, at && `${at}% ${t.project.phases.handover}`, `${after}% ${t.project.phases.after}`].filter(Boolean).join(" · ") : null;
  return (
    <div>
      <div aria-hidden className="flex h-2 gap-[3px]">
        {split.map((n, i) => n > 0 && <span key={i} style={{ flexGrow: n }} className={`basis-0 rounded-full ${fills[i]}`} />)}
      </div>
      <p className={`mt-2.5 text-[0.875rem] ${dark ? "text-paper/80" : "text-ink/80"}`}>{words ?? (at ? fill(t.offPlan.split, { a: before, b: at }) : `${before}% ${t.project.phases.before}`)}</p>
    </div>
  );
}

export function ProjectCard({ project: p, locale, t, tone = "light" }: { project: Project; locale: Locale; t: ProjectText; tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  const soft = dark ? "text-paper/70" : "text-muted";
  return (
    <article className="group relative flex h-full flex-col">
      <div className={`relative overflow-hidden rounded-card ${dark ? "aspect-[4/5] bg-palm-deep" : "aspect-[5/4] bg-sand"}`}>
        <Image
          src={mediaUrl(p.image)}
          alt=""
          fill
          sizes={dark ? "(min-width: 640px) 21rem, 80vw" : "(min-width: 1024px) 27rem, (min-width: 640px) 46vw, 92vw"}
          quality={80}
          className="object-cover transition-transform duration-[1.2s] ease-out-soft group-hover:scale-[1.045]"
        />
        <span className="absolute start-3 top-3 rounded-full bg-paper/92 px-3.5 py-1.5 text-[0.8125rem] font-medium text-ink">
          {p.ready ? t.project.readyNow : (t.offPlan.status[p.status] ?? p.status)}
        </span>
      </div>
      <div className="flex flex-1 flex-col px-1 pt-5">
        <h3 className="display text-[1.5rem] leading-[1.15] display-sm">
          <Link href={href(locale, `/projects/${p.slug}/`)} className="after:absolute after:inset-0 after:rounded-card">
            <bdi>{p.name}</bdi>
          </Link>
        </h3>
        <p className={`mt-1.5 mb-5 text-[0.9375rem] ${dark ? "text-paper/75" : "text-muted"}`}><bdi>{p.developer}</bdi> · {place(t, p.area || p.emirate)}</p>
        <dl className={`mt-auto mb-5 grid grid-cols-[1.25fr_1fr] gap-3 border-t pt-4 ${dark ? "border-paper/20" : "border-line"}`}>
          <div>
            <dt className={`text-[0.8125rem] ${soft}`}>{t.offPlan.from}</dt>
            <dd className="price mt-0.5 text-[1.25rem]"><Price aed={p.priceFrom} /></dd>
          </div>
          {!p.ready && (
            <div>
              <dt className={`text-[0.8125rem] ${soft}`}>{t.offPlan.handover}</dt>
              <dd className="price mt-0.5 text-[1.25rem]">{p.handover ? handover(p.handover, locale) : t.project.overdue}</dd>
            </div>
          )}
        </dl>
        {p.split ? <PlanBar split={p.split} t={t} dark={dark} /> : <p className={`text-[0.875rem] ${dark ? "text-paper/80" : "text-ink/80"}`}>{p.paymentPlan.length ? `${t.offPlan.plan}: ${p.paymentPlan.join(" / ")}` : t.project.noPlan}</p>}
      </div>
    </article>
  );
}
