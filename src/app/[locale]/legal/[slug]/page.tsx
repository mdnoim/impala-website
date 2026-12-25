import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/page/Breadcrumbs";
import { Guide } from "@/components/page/Guide";
import { href } from "@/i18n/config";
import { fill } from "@/i18n/fill";
import { getLegal, legalSlugs } from "@/lib/data";
import { date } from "@/lib/format";
import { pageMeta } from "@/lib/meta";
import { load, type PageProps } from "@/lib/page";

type Props = PageProps<{ slug: string }>;

export const generateStaticParams = () => legalSlugs.map((slug) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const { slug, locale, t } = await load(params);
  const name = t.legalPage.names[slug];
  if (!name) return {};
  return pageMeta({ locale, path: `/legal/${slug}/`, title: name, description: `${name}. ${t.footer.tagline}` });
}

export default async function Page({ params }: Props) {
  const { slug, locale, t } = await load(params);
  const page = (await getLegal(slug)) ?? notFound();
  const x = t.legalPage;
  return (
    <div className="shell pt-6 pb-18 lg:pt-10 lg:pb-28">
      <Breadcrumbs trail={[[x.names[slug]]]} locale={locale} t={t} />
      <h1 className="display mt-8 text-[clamp(2.5rem,1.7rem+3vw,4.5rem)] lg:mt-12">{x.names[slug]}</h1>
      {page.effective && <p className="mt-4 mb-12 text-muted lg:mb-16">{fill(x.effective, { date: date(new Date(`${page.effective} UTC`).toISOString(), locale) })}</p>}
      <Guide intro={page.intro} sections={page.sections} locale={locale} t={t}>
        <nav aria-label={x.other} className="mt-14 border-t border-line pt-6">
          <p className="font-medium">{x.other}</p>
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">{legalSlugs.filter((s) => s !== slug).map((s) => <li key={s}><Link href={href(locale, `/legal/${s}/`)} className="underline decoration-ink/30 underline-offset-4 hover:decoration-ink">{x.names[s]}</Link></li>)}</ul>
        </nav>
      </Guide>
    </div>
  );
}
