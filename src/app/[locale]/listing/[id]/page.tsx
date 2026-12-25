import { notFound } from "next/navigation";
import { AgentLine } from "@/components/detail/AgentLine";
import { Enquiry } from "@/components/detail/Enquiry";
import { Features } from "@/components/detail/Features";
import { Gallery } from "@/components/detail/Gallery";
import { MortgageNote } from "@/components/detail/MortgageNote";
import { PointMap } from "@/components/detail/PointMap";
import { ShareButton } from "@/components/detail/ShareButton";
import { ListingCard } from "@/components/cards/ListingCard";
import { Breadcrumbs } from "@/components/page/Breadcrumbs";
import { Facts, type Fact } from "@/components/page/Facts";
import { English } from "@/components/page/Prose";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { SaveButton } from "@/components/ui/SaveButton";
import { Price } from "@/components/ui/UiProvider";
import { cap } from "@/components/browse/options";
import site from "@/data/site.json";
import { href } from "@/i18n/config";
import { fill, homeTitle, place } from "@/i18n/fill";
import { getAgents, getAreas, getListings, toHome } from "@/lib/data";
import { date, number, price } from "@/lib/format";
import { mediaUrl } from "@/lib/media";
import { pageMeta } from "@/lib/meta";
import { load, type PageProps } from "@/lib/page";
import { agencySchema, breadcrumbSchema, jsonLd, listingSchema } from "@/lib/schema";

type Props = PageProps<{ id: string }>;

export const generateStaticParams = async () => (await getListings()).map(({ id }) => ({ id }));

async function find(id: string) {
  const [listings, agents] = await Promise.all([getListings(), getAgents()]);
  const l = listings.find((x) => x.id === id) ?? notFound();
  return { l, listings, agent: agents.find((a) => a.slug === l.agent) ?? agents[0] };
}

export async function generateMetadata({ params }: Props) {
  const { id, locale, t, ar } = await load(params);
  const { l, agent } = await find(id);
  const x = t.listingPage;
  const at = [l.building, place(t, l.area)].filter(Boolean).join(ar ? "، " : ", ");
  const title = homeTitle(t, locale, l.beds, l.type);
  return pageMeta({
    locale, path: `/listing/${id}/`, image: mediaUrl(l.images[0]),
    title: fill(x.title, { title, purpose: l.purpose === "sale" ? x.forSale : x.forRent, place: at }),
    description: fill(x.description, { title, place: at, size: number(l.sizeSqft, locale), price: price(l.price, "AED", site.usdRate, locale) + (l.period ? ` ${t.listing.perYear}` : ""), agent: ar ? agent.nameAr : agent.name }),
  });
}

export default async function Page({ params }: Props) {
  const { id, locale, t, ar } = await load(params);
  const { l, listings, agent } = await find(id);
  const x = t.listingPage;
  const comma = ar ? "، " : ", ";
  const area = place(t, l.area);
  const title = cap(homeTitle(t, locale, l.beds, l.type));
  const name = [title, l.building].filter(Boolean).join(comma);
  const agentName = ar ? agent.nameAr : agent.name;
  const guide = (await getAreas()).find((a) => a.match.includes(l.area));
  const list = l.purpose === "sale" ? "buy" : "rent";
  const similar = listings
    .filter((o) => o.id !== l.id && o.purpose === l.purpose)
    .map((o) => ({ o, far: (o.area === l.area ? 0 : 2) + (o.type === l.type ? 0 : 1) + Math.abs(Math.log(o.price / l.price)) }))
    .sort((a, b) => a.far - b.far).slice(0, 3).map(({ o }) => toHome(o));

  const facts: Fact[] = [
    [x.type, cap(t.types[l.type] ?? l.type)],
    [x.beds, l.beds === 0 ? t.filters.studio : l.beds],
    ...(l.baths ? [[x.baths, l.baths] as Fact] : []),
    [x.size, fill(x.sizeValue, { a: number(l.sizeSqft, locale), b: number(l.sizeSqft * 0.092903, locale) })],
    ...(l.purpose === "sale" ? [[x.sqftPrice, <Price key="p" aed={l.price / l.sizeSqft} exact />] as Fact] : []),
    [x.status, l.offPlan ? x.statusValue.offPlan : x.statusValue.ready],
    [x.listed, date(l.listedOn, locale)],
    ...(l.permit ? [[x.permit, <bdi key="n">{l.permit}</bdi>] as Fact] : []),
    [x.ref, <bdi key="r">{l.id}</bdi>],
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd([agencySchema(locale), listingSchema(l), breadcrumbSchema(locale, [[t.nav[list], `/${list}/`], [name, `/listing/${id}/`]])]) }} />
      <div className="shell pt-6 lg:pt-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Breadcrumbs trail={[[t.nav[list], `/${list}/`], [name]]} locale={locale} t={t} />
          <div className="flex items-center gap-2">
            <ShareButton label={x.share} copied={x.copied} />
            <SaveButton id={l.id} save={fill(t.listing.save, { name })} unsave={fill(t.listing.unsave, { name })} className="border border-ink/20" />
          </div>
        </div>
        <Gallery images={l.images} name={name} t={x} />
      </div>

      <div className="shell grid gap-12 pt-10 pb-18 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-20 lg:pt-14 lg:pb-28">
        <div className="min-w-0">
          <header>
            <p className="text-muted">{l.purpose === "sale" ? t.listing.sale : t.listing.rent} · {area}{comma}{place(t, l.emirate)}</p>
            <h1 className="display mt-3 text-[clamp(2.4rem,1.7rem+2.8vw,4.25rem)] leading-[1.05]">{title}{l.building && <span className="block text-ink/70"><bdi>{l.building}</bdi></span>}</h1>
            <p className="price mt-6 text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)]"><Price aed={l.price} />{l.period && <span className="ms-2 font-sans text-base font-normal text-muted">{t.listing.perYear}</span>}</p>
          </header>
          <section className="mt-10">
            <h2 className="sr-only">{x.facts}</h2>
            <Facts items={facts} />
          </section>
          <section className="mt-14">
            <h2 className="display display-sm mb-5 text-[2rem]">{x.about}</h2>
            <English locale={locale} note={t.common.english} className="max-w-[65ch] space-y-4 text-[1.0625rem] leading-[1.75] text-ink/85">
              {l.description.map((p, i) => <p key={i} className="mb-4">{p}</p>)}
            </English>
          </section>
          <Features groups={l.features} title={x.features} locale={locale} />
          {l.purpose === "sale" && <MortgageNote price={l.price} offPlan={l.offPlan} locale={locale} t={t} />}
          {l.location && (
            <section className="mt-14">
              <h2 className="display display-sm mb-5 text-[2rem]">{x.where}</h2>
              <PointMap lat={l.location.lat} lng={l.location.lng} name={l.location.exact && l.building ? l.building : area} note={l.location.exact ? [l.building, area].filter(Boolean).join(comma) : fill(t.map.approxOne, { area })} zoom={l.location.exact ? 14 : 12} t={t.map} />
              {guide && <div className="mt-6"><ArrowLink href={href(locale, `/areas/${guide.slug}/`)}>{fill(x.guide, { area })}</ArrowLink></div>}
            </section>
          )}
        </div>
        <aside>
          <div className="rounded-panel bg-white p-6 shadow-card sm:p-7 lg:sticky lg:top-28">
            <AgentLine agent={agent} label={x.agent} locale={locale} t={t} />
            <hr className="my-6 border-line" />
            <Enquiry subject={[name, area].join(comma)} agent={agentName} phone={agent.phone} title={t.enquiry.title} link={`${site.url}${href(locale, `/listing/${l.id}/`)}`} locale={locale} t={t.enquiry} />
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="bg-cream">
          <div className="shell py-18 lg:py-28">
            <AccentHeading text={x.similar} />
            <ul className="mt-12 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{similar.map((o) => <li key={o.id}><ListingCard listing={o} locale={locale} t={t} /></li>)}</ul>
          </div>
        </section>
      )}
    </>
  );
}
