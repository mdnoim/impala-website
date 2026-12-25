import Link from "next/link";
import { notFound } from "next/navigation";
import { cap } from "@/components/browse/options";
import { ProjectCard } from "@/components/cards/ProjectCard";
import { Enquiry } from "@/components/detail/Enquiry";
import { Gallery } from "@/components/detail/Gallery";
import { Plans } from "@/components/detail/Plans";
import { PointMap } from "@/components/detail/PointMap";
import { ShareButton } from "@/components/detail/ShareButton";
import { Breadcrumbs } from "@/components/page/Breadcrumbs";
import { Facts, type Fact } from "@/components/page/Facts";
import { English, Prose } from "@/components/page/Prose";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { Price } from "@/components/ui/UiProvider";
import site from "@/data/site.json";
import { href } from "@/i18n/config";
import { fill, place } from "@/i18n/fill";
import { getAreas, getProjectDetail, getProjects } from "@/lib/data";
import { handover, number } from "@/lib/format";
import { mediaUrl } from "@/lib/media";
import { pageMeta } from "@/lib/meta";
import { load, type PageProps } from "@/lib/page";
import { agencySchema, breadcrumbSchema, jsonLd } from "@/lib/schema";

type Props = PageProps<{ slug: string }>;

export const generateStaticParams = async () => (await getProjects()).map(({ slug }) => ({ slug }));

async function find(slug: string) {
  const projects = await getProjects();
  return { p: projects.find((x) => x.slug === slug) ?? notFound(), d: await getProjectDetail(slug), projects };
}

export async function generateMetadata({ params }: Props) {
  const { slug, locale, t } = await load(params);
  const { p } = await find(slug);
  const v = { name: p.name, developer: p.developer, area: place(t, p.area || p.emirate), price: number(p.priceFrom, locale) };
  return pageMeta({ locale, path: `/projects/${slug}/`, title: fill(t.project.title, v), description: fill(t.project.description, v), image: mediaUrl(p.image) });
}

export default async function Page({ params }: Props) {
  const { slug, locale, t, ar } = await load(params);
  const { p, d, projects } = await find(slug);
  const x = t.project;
  const comma = ar ? "، " : ", ";
  const at = [p.area, p.emirate].filter((v, i, l) => v && l.indexOf(v) === i).map((v) => place(t, v)).join(comma);
  const guide = (await getAreas()).find((a) => a.match.includes(p.area));
  const nearby = projects
    .filter((o) => o.slug !== slug && o.types.some((k) => p.types.includes(k)) && Boolean(o.commercial?.tower) === Boolean(p.commercial?.tower))
    .map((o) => ({ o, far: (o.area === p.area ? 0 : o.emirate === p.emirate ? 3 : 6) + Math.abs(Math.log(o.priceFrom / p.priceFrom)) }))
    .sort((a, b) => a.far - b.far).slice(0, 3).map(({ o }) => o);
  const bed = (n: number) => (n === 0 ? x.studio : String(Math.floor(n)));
  const known = (v: string | null) => (v && !/^(no information|not published|yes$|\d*%?$)/i.test(v) ? v : null);

  const facts: Fact[] = [
    [x.priceFrom, <Price key="a" aed={p.priceFrom} />],
    ...(d.priceTo && d.priceTo > p.priceFrom ? [[x.priceTo, <Price key="b" aed={d.priceTo} />] as Fact] : []),
    [x.handover, p.ready ? x.readyNow : p.handover ? handover(p.handover, locale) : x.overdue],
    ...(p.types.length ? [[x.type, p.types.map((v) => cap(t.types[v] ?? v)).join(comma)] as Fact] : []),
    ...(p.bedsMin !== null && p.bedsMax !== null ? [[x.beds, p.bedsMin === p.bedsMax ? bed(p.bedsMin) : fill(x.bedsRange, { a: bed(p.bedsMin), b: bed(p.bedsMax) })] as Fact] : []),
    ...(d.sizes && d.sizes !== "On request" ? [[x.sizes, <bdi key="s">{ar ? d.sizes.replace(/\s*sq\s?ft/i, " قدم مربع").replace(/\s*sq m/i, " متر مربع") : d.sizes.replace("sqft", "sq ft")}</bdi>] as Fact] : []),
    ...(p.unitsAvailable ? [[x.available, number(p.unitsAvailable, locale)] as Fact] : []),
    ...(d.serviceCharge ? [[x.service, fill(x.serviceValue, { n: d.serviceCharge })] as Fact] : []),
    ...(d.construction && /\d{4}/.test(d.construction) ? [[x.started, handover(d.construction, locale)] as Fact] : []),
    ...(d.progress ? [[x.progress, <bdi key="g">{d.progress}</bdi>] as Fact] : []),
    ...(d.escrow ? [[x.escrow, x.registered] as Fact] : []),
    ...(known(d.furnishing) || d.furnishing === "yes" ? [[x.furnishing, x.furnishingValues[d.furnishing!] ?? <span key="f" lang="en">{d.furnishing}</span>] as Fact] : []),
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd([agencySchema(locale), breadcrumbSchema(locale, [[t.nav.offPlan, "/off-plan/"], [p.name, `/projects/${slug}/`]])]) }} />
      <div className="shell pt-6 lg:pt-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Breadcrumbs trail={[p.commercial?.tower ? [t.nav.commercial, "/commercial/"] : [t.nav.offPlan, "/off-plan/"], [p.name]]} locale={locale} t={t} />
          <ShareButton label={t.listingPage.share} copied={t.listingPage.copied} />
        </div>
        <Gallery images={d.images.length ? d.images : [p.image]} name={p.name} t={t.listingPage} />
        <p className="mt-3 text-[0.8125rem] text-muted">{t.common.renders}</p>
      </div>

      <div className="shell grid gap-12 pt-8 pb-18 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-20 lg:pt-10 lg:pb-28">
        <div className="min-w-0">
          <header>
            <p className="text-muted">{t.offPlan.status[p.status] ?? p.status} · {at}</p>
            <h1 className="display mt-3 text-[clamp(2.4rem,1.7rem+2.8vw,4.25rem)] leading-[1.05]"><bdi>{p.name}</bdi></h1>
            <p className="mt-3 text-lg text-ink/75">{fill(x.by, { developer: p.developer })}</p>
          </header>
          <section className="mt-9">
            <h2 className="sr-only">{x.facts}</h2>
            <Facts items={facts} />
            <p className="mt-4 text-[0.875rem] text-muted">{p.overdue && `${fill(x.overdueNote, { date: handover(p.overdue, locale) })} `}{t.common.asOf}</p>
          </section>

          <section className="mt-14">
            <h2 className="display display-sm mb-6 text-[2rem]">{x.plan}</h2>
            {d.plans.length ? <Plans plans={d.plans} locale={locale} t={x} /> : <p className="max-w-[60ch] text-[1.0625rem] text-ink/80">{p.paymentPlan.length ? `${p.paymentPlan.join(" / ")}. ${x.planNote}` : x.planAsk}</p>}
            {!p.ready && <p className="mt-6 rounded-card bg-sand px-5 py-4 text-[0.9375rem]">{x.bank} <Link href={href(locale, "/mortgages/")} className="underline decoration-ink/30 underline-offset-4 hover:decoration-ink">{x.bankLink}</Link></p>}
          </section>

          {d.beds.length > 0 && (
            <section className="mt-14">
              <h2 className="display display-sm mb-5 text-[2rem]">{x.prices}</h2>
              <div tabIndex={0} role="region" aria-label={x.prices} className="overflow-x-auto">
                <table className="w-full min-w-[32rem] text-[0.9375rem]">
                  <thead><tr className="text-muted">{[x.home, x.size, x.price, x.left].map((h) => <th key={h} scope="col" className="py-2.5 pe-4 text-start font-normal">{h}</th>)}</tr></thead>
                  <tbody>
                    {d.beds.map((b) => (
                      <tr key={b.label} className="border-t border-line">
                        <th scope="row" className="py-3.5 pe-4 whitespace-nowrap text-start font-medium">{b.label === "Studio" ? x.studio : fill(x.bed, { n: parseInt(b.label) })}</th>
                        <td className="py-3.5 pe-4 whitespace-nowrap">{b.size ? `${b.size[0] === b.size[1] ? number(b.size[0], locale) : `${number(b.size[0], locale)} – ${number(b.size[1], locale)}`} ${t.listing.sqft}` : "–"}</td>
                        <td className="py-3.5 pe-4 font-medium whitespace-nowrap">{b.price ? <><Price aed={b.price[0]} />{b.price[1] > b.price[0] && <> – <Price aed={b.price[1]} /></>}</> : "–"}</td>
                        <td className="py-3.5">{b.available ?? "–"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-[0.875rem] text-muted">{x.pricesNote}</p>
            </section>
          )}

          {d.about.length > 0 && (
            <section className="mt-14">
              <h2 className="display display-sm mb-5 text-[2rem]">{x.about}</h2>
              <English locale={locale} note={t.common.english} className="max-w-[65ch]"><Prose blocks={d.about} locale={locale} /></English>
            </section>
          )}
          {d.amenities.length > 0 && (
            <section className="mt-14">
              <h2 className="display display-sm mb-5 text-[2rem]">{x.amenities}</h2>
              <ul lang="en" dir="ltr" className="gap-x-10 sm:columns-2">{d.amenities.map((a) => <li key={a} className="break-inside-avoid border-b border-line py-2.5">{a}</li>)}</ul>
            </section>
          )}
          {p.lat !== null && p.lng !== null && (
            <section className="mt-14">
              <h2 className="display display-sm mb-5 text-[2rem]">{x.where}</h2>
              <PointMap lat={p.lat} lng={p.lng} name={p.name} note={at} zoom={13} t={t.map} />
              {guide && <div className="mt-6"><ArrowLink href={href(locale, `/areas/${guide.slug}/`)}>{fill(t.listingPage.guide, { area: ar ? guide.nameAr : guide.name })}</ArrowLink></div>}
            </section>
          )}
        </div>
        <aside>
          <div className="rounded-panel bg-white p-6 shadow-card sm:p-7 lg:sticky lg:top-28">
            <Enquiry subject={fill(x.subject, { name: p.name, developer: p.developer })} agent={ar ? "امبالا" : "Impala"} phone={site.whatsapp} title={t.enquiry.projectTitle} link={`${site.url}${href(locale, `/projects/${slug}/`)}`} locale={locale} t={t.enquiry} />
          </div>
        </aside>
      </div>

      {nearby.length > 0 && (
        <section className="bg-cream">
          <div className="shell py-18 lg:py-28">
            <AccentHeading text={nearby.every((o) => o.area === p.area) && p.area ? x.similar : x.similarAny} />
            <ul className="mt-12 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{nearby.map((o) => <li key={o.slug}><ProjectCard project={o} locale={locale} t={t} /></li>)}</ul>
          </div>
        </section>
      )}
    </>
  );
}
