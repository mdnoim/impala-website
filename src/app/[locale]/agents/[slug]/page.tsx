import { notFound } from "next/navigation";
import { AgentButtons, AgentPhoto } from "@/components/cards/AgentCard";
import { ListingCard } from "@/components/cards/ListingCard";
import { Breadcrumbs } from "@/components/page/Breadcrumbs";
import { Facts } from "@/components/page/Facts";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { ArrowLink } from "@/components/ui/ArrowLink";
import site from "@/data/site.json";
import type { Accent } from "@/i18n";
import { href } from "@/i18n/config";
import { fill } from "@/i18n/fill";
import { getAgents, getListings, toHome } from "@/lib/data";
import { mediaUrl } from "@/lib/media";
import { pageMeta } from "@/lib/meta";
import { load, type PageProps } from "@/lib/page";
import { agencySchema, jsonLd } from "@/lib/schema";

type Props = PageProps<{ slug: string }>;

export const generateStaticParams = async () => (await getAgents()).map(({ slug }) => ({ slug }));

const find = async (slug: string) => (await getAgents()).find((a) => a.slug === slug) ?? notFound();

export async function generateMetadata({ params }: Props) {
  const { slug, locale, t, ar } = await load(params);
  const a = await find(slug);
  return pageMeta({ locale, path: `/agents/${slug}/`, title: fill(t.teamPage.agentTitle, { name: ar ? a.nameAr : a.name, role: ar ? a.roleAr : a.role }), description: ar ? a.bioAr : a.bio, image: a.photo ? mediaUrl(a.photo) : undefined });
}

export default async function Page({ params }: Props) {
  const { slug, locale, t, ar } = await load(params);
  const a = await find(slug);
  const x = t.teamPage;
  const name = ar ? a.nameAr : a.name;
  const first = name.split(" ")[0];
  const comma = ar ? "، " : ", ";
  const homes = (await getListings()).filter((l) => l.agent === slug).sort((p, q) => q.listedOn.localeCompare(p.listedOn));
  const person = { "@type": "RealEstateAgent", name: a.name, url: `${site.url}/agents/${slug}/`, telephone: a.phone, email: a.email, knowsLanguage: a.languages, parentOrganization: { "@id": `${site.url}/#agency` } };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd([agencySchema(locale), person]) }} />
      <div className="shell pt-6 pb-18 lg:pt-10 lg:pb-28">
        <Breadcrumbs trail={[[t.nav.team, "/agents/"], [name]]} locale={locale} t={t} />
        <div className="mt-8 grid gap-10 lg:mt-12 lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-20">
          <AgentPhoto agent={a} locale={locale} sizes="(min-width: 1024px) 34rem, 92vw" className="rounded-panel" priority />
          <div>
            <h1 className="display text-[clamp(2.75rem,1.8rem+3.8vw,5.25rem)]">{name}</h1>
            <p className="mt-3 text-lg text-muted">{ar ? a.roleAr : a.role}</p>
            <p className="mt-7 max-w-[56ch] text-[1.125rem] leading-[1.7] text-ink/85">{ar ? a.bioAr : a.bio}</p>
            <Facts className="mt-7 max-w-[34rem]" items={[
              [x.focus, a.specialties.map((s) => (ar ? x.specialties[s] ?? s : s)).join(comma)],
              [x.languages, a.languages.map((l) => t.languages[l]).join(comma)],
            ]} />
            <div className="mt-8"><AgentButtons agent={a} locale={locale} t={t} /></div>
          </div>
        </div>
      </div>
      <section className="bg-cream">
        <div className="shell py-18 lg:py-28">
          <AccentHeading text={x.homes.map((s) => s.replace("{name}", first)) as Accent} />
          {homes.length ? (
            <ul className="mt-10 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{homes.map((l) => <li key={l.id}><ListingCard listing={toHome(l)} locale={locale} t={t} /></li>)}</ul>
          ) : <p className="mt-5 max-w-[50ch] text-lg text-ink/75">{fill(x.homesNone, { name: first })}</p>}
          <div className="mt-12"><ArrowLink href={href(locale, "/agents/")}>{x.back}</ArrowLink></div>
        </div>
      </section>
    </>
  );
}
