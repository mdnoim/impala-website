import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/i18n";
import { href, type Locale } from "@/i18n/config";
import { fill, minutesRead } from "@/i18n/fill";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { Reveal } from "@/components/ui/Motion";
import { mediaUrl } from "@/lib/media";
import { date } from "@/lib/format";
import type { Agent, Article } from "@/lib/types";

export function Insights({ articles, agents, image, locale, t }: { articles: Article[]; agents: Agent[]; image: string; locale: Locale; t: Dictionary }) {
  const ar = locale === "ar";
  const [lead, ...rest] = articles;
  const reviewer = (slug: string) => {
    const a = agents.find((x) => x.slug === slug);
    return a ? (ar ? a.nameAr : a.name) : "";
  };
  const meta = (a: Article) => [ar ? a.topicAr : a.topic, minutesRead(t, locale, a.minutes)].join(" · ");
  return (
    <section className="shell pt-4 pb-18 lg:pt-6 lg:pb-32">
      <Reveal className="grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-end">
        <AccentHeading text={t.insights.h2} />
        <p className="max-w-[40ch] text-lg text-muted lg:justify-self-end">{t.insights.text}</p>
      </Reveal>
      <div className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-12 lg:gap-16">
        <Reveal className="group relative lg:col-span-7">
          <article>
            <div className="relative aspect-[16/10] overflow-hidden rounded-panel bg-sand">
              <Image src={mediaUrl(image)} alt="" fill sizes="(min-width: 1024px) 46rem, 92vw" quality={80} className="object-cover transition-transform duration-[1.2s] ease-out-soft group-hover:scale-[1.03]" />
            </div>
            <p className="mt-6 text-[0.875rem] text-muted">{meta(lead)}</p>
            <h3 className="display display-sm mt-2 max-w-[24ch] text-[clamp(1.6rem,1.2rem+1.4vw,2.25rem)] leading-[1.14]">
              <Link href={href(locale, `/insights/${lead.slug}/`)} className="after:absolute after:inset-0">{ar ? lead.titleAr : lead.title}</Link>
            </h3>
            <p className="mt-3 max-w-[60ch] text-muted">{ar ? lead.summaryAr : lead.summary}</p>
            <p className="mt-4 text-[0.875rem]">{fill(t.insights.reviewed, { name: reviewer(lead.reviewer) })} · {date(lead.updated, locale)}</p>
          </article>
        </Reveal>
        <Reveal className="lg:col-span-5">
          <ul>
            {rest.map((a) => (
              <li key={a.slug} className="group relative border-t border-line py-6 first:border-t-0 first:pt-0">
                <p className="text-[0.875rem] text-muted">{meta(a)}</p>
                <h3 className="mt-1.5 text-[1.125rem] leading-snug font-medium transition-colors duration-300 group-hover:text-clay-deep">
                  <Link href={href(locale, `/insights/${a.slug}/`)} className="after:absolute after:inset-0">{ar ? a.titleAr : a.title}</Link>
                </h3>
                <p className="mt-2 text-[0.875rem] text-ink/80">{fill(t.insights.reviewed, { name: reviewer(a.reviewer) })}</p>
              </li>
            ))}
          </ul>
          <div className="mt-4">
            <ArrowLink href={href(locale, "/insights/")}>{t.insights.all}</ArrowLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
