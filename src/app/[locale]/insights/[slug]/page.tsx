import Image from "next/image";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/browse/ArticlesBrowser";
import { AgentLine } from "@/components/detail/AgentLine";
import { Breadcrumbs } from "@/components/page/Breadcrumbs";
import { Guide } from "@/components/page/Guide";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { WhatsAppLink } from "@/components/ui/Button";
import site from "@/data/site.json";
import { fill, minutesRead } from "@/i18n/fill";
import { articleRows } from "@/lib/articles";
import { getAgents, getArticleBody, getArticles } from "@/lib/data";
import { date, whatsapp } from "@/lib/format";
import { mediaUrl } from "@/lib/media";
import { pageMeta } from "@/lib/meta";
import { load, type PageProps } from "@/lib/page";
import { agencySchema, jsonLd } from "@/lib/schema";

type Props = PageProps<{ slug: string }>;

export const generateStaticParams = async () => (await getArticles()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const { slug, locale, ar } = await load(params);
  const a = (await getArticles()).find((x) => x.slug === slug) ?? notFound();
  const { image } = await getArticleBody(slug);
  return pageMeta({ locale, path: `/insights/${slug}/`, title: ar ? a.titleAr : a.title, description: (ar ? a.summaryAr : a.summary) ?? "", image: image ? mediaUrl(image) : undefined });
}

export default async function Page({ params }: Props) {
  const { slug, locale, t, ar } = await load(params);
  const [rows, agents, body] = await Promise.all([articleRows(locale), getAgents(), getArticleBody(slug)]);
  const a = rows.find((x) => x.slug === slug) ?? notFound();
  const agent = agents.find((x) => x.slug === a.reviewer) ?? agents[0];
  const x = t.insightsPage;
  const title = ar ? a.titleAr : a.title;
  const more = [...rows.filter((r) => r.slug !== slug && r.topic === a.topic), ...rows.filter((r) => r.slug !== slug && r.topic !== a.topic)].slice(0, 3);
  const schema = {
    "@type": "Article", headline: a.title, description: a.summary, datePublished: a.published, dateModified: a.updated, inLanguage: "en",
    mainEntityOfPage: `${site.url}/insights/${slug}/`, publisher: { "@id": `${site.url}/#agency` }, reviewedBy: { "@type": "Person", name: agent.name, url: `${site.url}/agents/${agent.slug}/` },
    ...(body.image && { image: new URL(mediaUrl(body.image), site.url).href }),
  };
  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd([agencySchema(locale), schema]) }} />
      <header className="shell pt-6 lg:pt-10">
        <Breadcrumbs trail={[[t.nav.insights, "/insights/"], [title]]} locale={locale} t={t} />
        <p className="mt-10 text-muted lg:mt-14">{ar ? a.topicAr : a.topic} · {minutesRead(t, locale, a.minutes)}</p>
        <h1 className="display mt-3 max-w-[20ch] text-[clamp(2.5rem,1.7rem+3.3vw,4.75rem)] leading-[1.04]">{title}</h1>
        <p className="mt-6 max-w-[58ch] text-xl leading-relaxed text-ink/75">{ar ? a.summaryAr : a.summary}</p>
        <p className="mt-6 text-[0.9375rem]">{fill(t.insights.reviewed, { name: a.by })} · {fill(t.common.updated, { date: date(a.updated, locale) })}</p>
        {body.image && (
          <>
            <div className="relative mt-10 aspect-[4/3] overflow-hidden rounded-panel bg-sand sm:aspect-[21/9]"><Image src={mediaUrl(body.image)} alt="" fill preload quality={80} sizes="(min-width: 1344px) 84rem, 92vw" className="object-cover" /></div>
            {body.credit && <p className="mt-3 text-[0.8125rem] text-muted">{fill(x.about, { name: body.credit })}</p>}
          </>
        )}
      </header>
      {body.facts.length > 0 && (
        <section className="shell pt-12">
          <h2 className="sr-only">{x.facts}</h2>
          <dl lang="en" dir="ltr" className="grid grid-cols-2 gap-x-8 gap-y-6 lg:grid-cols-4">
            {body.facts.map((f) => <div key={f.l} className="flex flex-col-reverse justify-end border-t border-ink/20 pt-4"><dt className="mt-1 text-[0.9375rem] text-muted">{f.l}</dt><dd className="price text-[1.75rem]">{f.v}</dd></div>)}
          </dl>
        </section>
      )}
      <div className="shell py-14 lg:py-20">
        <Guide intro={body.intro} sections={body.sections} locale={locale} t={t}>
          <div className="mt-14 rounded-panel bg-sand p-6 sm:p-8">
            <p className="display display-sm mb-6 text-[1.625rem]">{x.ask}</p>
            <AgentLine agent={agent} label={x.by} locale={locale} t={t} />
            <WhatsAppLink className="mt-6 w-full" href={whatsapp(agent.phone, fill(x.message, { name: ar ? agent.nameAr : agent.name, title }))}>{fill(t.team.whatsapp, { name: ar ? agent.nameAr : agent.name })}</WhatsAppLink>
          </div>
        </Guide>
      </div>
      <section className="bg-cream">
        <div className="shell py-18 lg:py-28">
          <AccentHeading text={x.more} />
          <ul className="mt-10 grid gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">{more.map((r) => <li key={r.slug}><ArticleCard a={r} locale={locale} t={t} /></li>)}</ul>
        </div>
      </section>
    </article>
  );
}
