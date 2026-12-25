"use client";

import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/i18n";
import { href, type Locale } from "@/i18n/config";
import { fill, minutesRead } from "@/i18n/fill";
import { date } from "@/lib/format";
import { mediaUrl } from "@/lib/media";
import type { Article } from "@/lib/types";
import { useQuery } from "./useQuery";

export type ArticleRow = Article & { image: string | null; by: string };

export function ArticleCard({ a, locale, t }: { a: ArticleRow; locale: Locale; t: Pick<Dictionary, "insights"> }) {
  const ar = locale === "ar";
  return (
    <article className="group relative">
      <div className="relative aspect-[3/2] overflow-hidden rounded-card bg-sand">
        {a.image && <Image src={mediaUrl(a.image)} alt="" fill sizes="(min-width: 1024px) 27rem, (min-width: 640px) 46vw, 92vw" quality={80} className="object-cover transition-transform duration-[1.2s] ease-out-soft group-hover:scale-[1.045]" />}
      </div>
      <p className="mt-5 text-[0.875rem] text-muted">{ar ? a.topicAr : a.topic} · {minutesRead(t, locale, a.minutes)}</p>
      <h3 className="display display-sm mt-2 text-[1.5rem] leading-[1.18]"><Link href={href(locale, `/insights/${a.slug}/`)} className="after:absolute after:inset-0">{ar ? a.titleAr : a.title}</Link></h3>
      <p className="mt-2.5 line-clamp-3 text-[0.9375rem] text-ink/80">{ar ? a.summaryAr : a.summary}</p>
      <p className="mt-3 text-[0.875rem] text-muted">{fill(t.insights.reviewed, { name: a.by })} · {date(a.updated, locale)}</p>
    </article>
  );
}

export function ArticlesBrowser({ articles, locale, t }: { articles: ArticleRow[]; locale: Locale; t: Pick<Dictionary, "insights" | "insightsPage"> }) {
  const { get, set } = useQuery();
  const topic = get("topic");
  const topics = [...new Map(articles.map((a) => [a.topic, locale === "ar" ? a.topicAr : a.topic]))];
  const list = topic ? articles.filter((a) => a.topic === topic) : articles;
  return (
    <div className="shell pb-18 lg:pb-28">
      <div role="group" aria-label={t.insightsPage.topic} className="flex flex-wrap gap-2">
        {[["", t.insightsPage.all], ...topics].map(([v, label]) => (
          <button key={v} type="button" aria-pressed={topic === v} onClick={() => set({ topic: v })} className={`min-h-11 rounded-full border px-4.5 text-[0.9375rem] transition-colors ${topic === v ? "border-ink bg-ink text-paper" : "border-ink/20 hover:border-ink"}`}>{label}</button>
        ))}
      </div>
      <h2 className="sr-only">{topics.find(([v]) => v === topic)?.[1] ?? t.insightsPage.all}</h2>
      <ul className="mt-10 grid gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">{list.map((a) => <li key={a.slug}><ArticleCard a={a} locale={locale} t={t} /></li>)}</ul>
    </div>
  );
}
