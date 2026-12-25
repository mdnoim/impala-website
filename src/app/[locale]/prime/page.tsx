import { ProjectsBrowser } from "@/components/browse/ProjectsBrowser";
import { ListingCard } from "@/components/cards/ListingCard";
import { AskBand } from "@/components/page/AskBand";
import { PhotoHero } from "@/components/page/PhotoHero";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Reveal } from "@/components/ui/Motion";
import home from "@/data/home.json";
import site from "@/data/site.json";
import { fill } from "@/i18n/fill";
import { getListings, getProjects, toHome } from "@/lib/data";
import { whatsapp } from "@/lib/format";
import { pageMeta } from "@/lib/meta";
import { load, pickText, type PageProps } from "@/lib/page";

const PRIME_FROM = 10_000_000;

export async function generateMetadata({ params }: PageProps) {
  const { locale, t } = await load(params);
  return pageMeta({ locale, path: "/prime/", title: t.prime.title, description: t.prime.description });
}

export default async function Page({ params }: PageProps) {
  const { locale, t } = await load(params);
  const p = t.prime;
  const [projects, listings] = await Promise.all([getProjects(), getListings()]);
  const prime = projects.filter((x) => x.prime);
  const hero = prime.find((x) => x.slug === home.prime.project) ?? prime[0];
  const own = listings.filter((l) => l.purpose === "sale" && l.price >= PRIME_FROM).sort((a, b) => b.price - a.price).map(toHome);
  return (
    <>
      <PhotoHero image={home.prime.image ?? hero.image} credit={fill(p.credit, { name: hero.name })} trail={[[t.nav.prime]]} locale={locale} t={t} tall>
        <p className="text-white/90">{p.eyebrow}</p>
        <AccentHeading as="h1" text={p.h1} className="mt-3 max-w-[12ch] text-[clamp(3rem,1.8rem+5.4vw,7.25rem)]" />
        <p className="mt-6 max-w-[46ch] text-lg text-white/90">{p.text}</p>
      </PhotoHero>
      <div className="shell pt-18 pb-10 lg:pt-28"><AccentHeading text={p.addresses} className="max-w-[14ch]" /></div>
      <ProjectsBrowser kind="prime" projects={prime} phone={site.whatsapp} locale={locale} t={pickText(t, "filters", "map", "types", "places", "search", "offPlan", "project", "commercial", "prime")} />
      {own.length > 0 && (
        <section className="bg-cream">
          <div className="shell py-18 lg:py-28">
            <Reveal className="grid gap-5 lg:grid-cols-[1.5fr_1fr] lg:items-end">
              <AccentHeading text={p.own} />
              <p className="max-w-[38ch] text-lg text-ink/75 lg:justify-self-end">{p.ownText}</p>
            </Reveal>
            <ul className="mt-12 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{own.map((l) => <li key={l.id}><ListingCard listing={l} locale={locale} t={t} /></li>)}</ul>
          </div>
        </section>
      )}
      <div className="pt-4"><AskBand title={p.private} text={p.privateText} cta={p.cta} href={whatsapp(site.whatsapp, p.message)} /></div>
    </>
  );
}
