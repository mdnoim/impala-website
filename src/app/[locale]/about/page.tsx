import Image from "next/image";
import Link from "next/link";
import { AgentLine } from "@/components/detail/AgentLine";
import { Breadcrumbs } from "@/components/page/Breadcrumbs";
import { Facts } from "@/components/page/Facts";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { Reveal } from "@/components/ui/Motion";
import home from "@/data/home.json";
import site from "@/data/site.json";
import { href } from "@/i18n/config";
import { fill } from "@/i18n/fill";
import { getAgents, getListings } from "@/lib/data";
import { mediaUrl } from "@/lib/media";
import { pageMeta } from "@/lib/meta";
import { load, type PageProps } from "@/lib/page";
import { agencySchema, jsonLd } from "@/lib/schema";

const DARI = "https://www.dari.ae/en/app/directory/profession?id=35612";

export async function generateMetadata({ params }: PageProps) {
  const { locale, t } = await load(params);
  return pageMeta({ locale, path: "/about/", title: t.aboutPage.title, description: t.aboutPage.description, full: true });
}

export default async function Page({ params }: PageProps) {
  const { locale, t } = await load(params);
  const x = t.aboutPage;
  const [agents, listings] = await Promise.all([getAgents(), getListings()]);
  const n = (p: string) => listings.filter((l) => l.purpose === p).length;
  const numbers = [
    [agents.length, x.facts.advisors, "/agents/"], [site.languages.length, x.facts.languages, null],
    [n("sale"), x.facts.sale, "/buy/"], [n("rent"), x.facts.rent, "/rent/"],
  ] as const;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd([agencySchema(locale)]) }} />
      <header className="shell pt-6 lg:pt-10">
        <Breadcrumbs trail={[[t.nav.about]]} locale={locale} t={t} />
        <AccentHeading as="h1" text={x.h1} className="mt-8 max-w-[15ch] rtl:max-w-[20ch] text-[clamp(2.9rem,1.8rem+4.8vw,6.5rem)] lg:mt-12" />
      </header>
      <div className="px-2.5 pt-10 sm:px-4 lg:pt-14">
        <div className="relative mx-auto aspect-[4/3] max-w-[112rem] overflow-hidden rounded-panel bg-sand sm:aspect-[21/9]"><Image src={mediaUrl(home.why.image)} alt="" fill preload quality={80} sizes="100vw" className="object-cover" /></div>
        <p className="mx-auto max-w-[112rem] px-4 pt-3 text-[0.8125rem] text-muted">{fill(x.credit, { name: home.why.credit })}</p>
      </div>
      <section className="shell grid gap-10 py-18 lg:grid-cols-[1.35fr_1fr] lg:gap-24 lg:py-28">
        <p className="display display-sm text-[clamp(1.6rem,1.1rem+1.9vw,2.6rem)] leading-[1.25]">{x.lead}</p>
        <div className="space-y-5 text-[1.0625rem] leading-[1.75] text-ink/85">{x.text.map((p) => <p key={p}>{p}</p>)}</div>
      </section>
      <section className="shell pb-18 lg:pb-28">
        <h2 className="sr-only">{x.factsTitle}</h2>
        <ul className="grid grid-cols-2 gap-x-8 gap-y-8 lg:grid-cols-4">
          {numbers.map(([v, label, to]) => {
            const inner = <><span className="display block text-[clamp(3rem,2rem+3vw,5rem)] leading-none">{v}</span><span className="mt-3 block text-ink/75">{label}</span></>;
            return <li key={label} className="border-t border-ink/20 pt-5">{to ? <Link href={href(locale, to)} className="group block hover:text-clay-deep">{inner}</Link> : inner}</li>;
          })}
        </ul>
      </section>
      <section className="bg-cream">
        <div className="shell py-18 lg:py-28">
          <Reveal><AccentHeading text={x.how} /></Reveal>
          <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {x.steps.map((s) => <li key={s.t} className="border-t border-ink/20 pt-5"><h3 className="text-[1.1875rem] font-semibold">{s.t}</h3><p className="mt-2.5 text-ink/75">{s.d}</p></li>)}
          </ol>
        </div>
      </section>
      <section className="shell grid gap-12 py-18 lg:grid-cols-2 lg:gap-20 lg:py-28">
        <div>
          <AccentHeading text={x.licence} className="max-w-[12ch]" />
          <p className="mt-5 mb-8 max-w-[42ch] text-lg text-muted">{x.licenceText}</p>
          <a href={DARI} target="_blank" rel="noopener" className="underline decoration-ink/30 underline-offset-4 hover:decoration-ink">{x.check}</a>
        </div>
        <div>
          <Facts className="" items={[[x.legal, <bdi key="l" lang="en">{site.legalName}</bdi>], [x.trade, <bdi key="t">{site.tradeLicence}</bdi>], [x.broker, <bdi key="b">{site.brokerLicence}</bdi>], [x.office, site.address[locale]]]} />
          <div className="mt-9 rounded-card bg-sand p-5 sm:p-6"><AgentLine agent={agents[0]} label={x.founder} locale={locale} t={t} /></div>
          <div className="mt-7"><ArrowLink href={href(locale, "/agents/")}>{x.team}</ArrowLink></div>
        </div>
      </section>
    </>
  );
}
