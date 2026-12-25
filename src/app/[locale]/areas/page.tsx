import { AreaCard } from "@/components/cards/AreaCard";
import { PageIntro } from "@/components/page/PageIntro";
import site from "@/data/site.json";
import { fill } from "@/i18n/fill";
import { getAreas, getListings, getMarket } from "@/lib/data";
import { price } from "@/lib/format";
import { pageMeta } from "@/lib/meta";
import { load, type PageProps } from "@/lib/page";

export async function generateMetadata({ params }: PageProps) {
  const { locale, t } = await load(params);
  return pageMeta({ locale, path: "/areas/", title: t.areasPage.title, description: t.areasPage.description });
}

export default async function Page({ params }: PageProps) {
  const { locale, t } = await load(params);
  const x = t.areasPage;
  const [areas, listings] = await Promise.all([getAreas(), getListings()]);
  const meta = Object.fromEntries(await Promise.all(areas.map(async (a) => {
    const n = listings.filter((l) => a.match.includes(l.area)).length;
    const m = await getMarket(a.slug);
    return [a.slug, [
      m?.from && fill(x.fromPrice, { price: price(m.from, "AED", site.usdRate, locale) }),
      n > 0 && (n === 1 ? t.areas.homes.one : fill(t.areas.homes.many, { n })),
    ].filter(Boolean).join(" · ") || t.areas.guide] as const;
  })));
  const groups = [["Abu Dhabi", "abu-dhabi", x.abuDhabi, x.abuDhabiText], ["Dubai", "dubai", x.dubai, x.dubaiText]] as const;
  return (
    <>
      <PageIntro h1={x.h1} text={x.text} trail={[[t.nav.areas]]} locale={locale} t={t} />
      {groups.map(([emirate, id, title, text]) => (
        <section key={id} id={id} className={`scroll-mt-20 ${id === "dubai" ? "bg-cream" : ""}`}>
          <div className={`shell ${id === "dubai" ? "py-18 lg:py-28" : "pb-18 lg:pb-28"}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3">
              <h2 className="display h-section">{title}</h2>
              <p className="max-w-[46ch] text-ink/75">{text}</p>
            </div>
            <ul className="mt-10 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {areas.filter((a) => a.emirate === emirate).map((a) => <li key={a.slug}><AreaCard area={a} meta={meta[a.slug]} locale={locale} /></li>)}
            </ul>
          </div>
        </section>
      ))}
    </>
  );
}
