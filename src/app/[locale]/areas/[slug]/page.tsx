import { notFound } from "next/navigation";
import { ListingCard } from "@/components/cards/ListingCard";
import { ProjectCard } from "@/components/cards/ProjectCard";
import { AskBand } from "@/components/page/AskBand";
import { Guide } from "@/components/page/Guide";
import { PhotoHero } from "@/components/page/PhotoHero";
import { English, Html } from "@/components/page/Prose";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { Price } from "@/components/ui/UiProvider";
import site from "@/data/site.json";
import type { Accent } from "@/i18n";
import { href } from "@/i18n/config";
import { fill, onIsland } from "@/i18n/fill";
import { getAreaGuide, getAreas, getListings, getMarket, getProjects, isResidential, toHome } from "@/lib/data";
import { date, whatsapp } from "@/lib/format";
import { mediaUrl } from "@/lib/media";
import { pageMeta } from "@/lib/meta";
import { load, type PageProps } from "@/lib/page";
import { agencySchema, breadcrumbSchema, jsonLd } from "@/lib/schema";

type Props = PageProps<{ slug: string }>;

export const generateStaticParams = async () => (await getAreas()).map(({ slug }) => ({ slug }));

const find = async (slug: string) => (await getAreas()).find((a) => a.slug === slug) ?? notFound();

export async function generateMetadata({ params }: Props) {
  const { slug, locale, t, ar } = await load(params);
  const a = await find(slug);
  const guide = await getAreaGuide(slug);
  const area = ar ? a.nameAr : a.name;
  const description = guide ? (ar ? a.noteAr : guide.dek) : fill(t.areaPage.descriptionDubai, { area });
  return pageMeta({ locale, path: `/areas/${slug}/`, title: onIsland(fill(t.areaPage.title, { area }), area), description, image: a.image ? mediaUrl(a.image) : undefined });
}

export default async function Page({ params }: Props) {
  const { slug, locale, t, ar } = await load(params);
  const a = await find(slug);
  const x = t.areaPage;
  const area = ar ? a.nameAr : a.name;
  const [guide, m, listings, projects] = await Promise.all([getAreaGuide(slug), getMarket(slug), getListings(), getProjects()]);
  const homes = listings.filter((l) => a.match.includes(l.area)).sort((p, q) => q.listedOn.localeCompare(p.listedOn));
  const offPlan = projects.filter((p) => a.match.includes(p.area) && isResidential(p));
  const named = (h: Accent) => h.map((s) => onIsland(s.replace("{area}", area), area)) as Accent;
  const count = (purpose: string) => homes.filter((h) => h.purpose === purpose).length;
  const q = (list: string) => `${href(locale, `/${list}/`)}?area=${encodeURIComponent(a.match[0])}`;
  const handovers = m?.handovers && <bdi>{m.handovers}</bdi>;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd([agencySchema(locale), breadcrumbSchema(locale, [[t.nav.areas, "/areas/"], [area, `/areas/${slug}/`]])]) }} />
      <PhotoHero image={a.image!} credit={a.imageCredit ? fill(t.prime.credit, { name: a.imageCredit }) : t.common.render} trail={[[t.nav.areas, "/areas/"], [area]]} locale={locale} t={t}>
        <h1 className="display text-[clamp(3rem,1.8rem+5.4vw,7rem)] leading-[0.95]">{area}</h1>
        <p className="mt-5 max-w-[52ch] text-lg text-white/90">{ar ? a.noteAr : (guide?.dek ?? a.note)}</p>
      </PhotoHero>

      {m && (
        <section className="shell pt-14 lg:pt-20">
          <h2 className="display display-sm text-[2rem]">{x.prices}</h2>
          <dl className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {([[x.selling, m.selling], [x.from, m.from && <Price aed={m.from} />], [x.median, m.median && <Price aed={m.median} />], [x.handovers, handovers]] as const).filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="border-t border-ink/20 pt-4"><dt className="text-[0.9375rem] text-muted">{k}</dt><dd className="price mt-1.5 text-[1.75rem]">{v}</dd></div>
            ))}
          </dl>
          <p className="mt-5 text-[0.875rem] text-muted">{fill(x.pricesNote, { date: date(m.asOf, locale) })}</p>
        </section>
      )}

      {homes.length > 0 && (
        <section className="shell pt-18 lg:pt-28">
          <AccentHeading text={named(x.homes)} />
          <ul className="mt-10 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{homes.slice(0, 3).map((l) => <li key={l.id}><ListingCard listing={toHome(l)} locale={locale} t={t} /></li>)}</ul>
          <div className="mt-10 flex flex-wrap gap-3">
            {count("sale") > 0 && <ArrowLink href={q("buy")}>{x.seeHomes}</ArrowLink>}
            {count("rent") > 0 && <ArrowLink href={q("rent")}>{x.seeRent}</ArrowLink>}
          </div>
        </section>
      )}

      {guide && (
        <section className="shell py-18 lg:py-28">
          <Guide intro={guide.intro} sections={guide.sections} locale={locale} t={t} />
        </section>
      )}

      {guide && guide.glance.length > 0 && (
        <section className="bg-cream">
          <div className="shell grid gap-8 py-18 lg:grid-cols-[17rem_1fr] lg:gap-20 lg:py-28">
            <div>
              <h2 className="display display-sm text-[2rem]">{x.glance}</h2>
              {guide.updated && <p className="mt-3 text-[0.9375rem] text-ink/75">{fill(t.common.updated, { date: date(guide.updated, locale) })}</p>}
            </div>
            <English locale={locale} note={t.common.english}>
              <dl>{guide.glance.map(([k, v]) => <div key={k} className="grid gap-1 border-t border-ink/15 py-3.5 sm:grid-cols-[12rem_1fr] sm:gap-8"><dt className="text-ink/75">{k}</dt><dd><Html h={v} locale={locale} /></dd></div>)}</dl>
            </English>
          </div>
        </section>
      )}

      {offPlan.length > 0 && (
        <section className="shell py-18 lg:py-28">
          <AccentHeading text={named(x.projects)} />
          <ul className="mt-10 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{offPlan.slice(0, 6).map((p) => <li key={p.slug}><ProjectCard project={p} locale={locale} t={t} /></li>)}</ul>
          {offPlan.length > 6 && <div className="mt-10"><ArrowLink href={q("off-plan")}>{x.seeProjects}</ArrowLink></div>}
          <p className="mt-8 text-[0.875rem] text-muted">{t.offPlan.renders}</p>
        </section>
      )}
      <AskBand title={named(x.ask)} text={x.askText} cta={t.whatsapp.label} href={whatsapp(site.whatsapp, fill(x.message, { area }))} />
    </>
  );
}
