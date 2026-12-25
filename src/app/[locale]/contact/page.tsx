import { Contact } from "@/components/home/Contact";
import { PointMap } from "@/components/detail/PointMap";
import { PageIntro } from "@/components/page/PageIntro";
import { AccentHeading } from "@/components/ui/AccentHeading";
import site from "@/data/site.json";
import { pageMeta } from "@/lib/meta";
import { load, type PageProps } from "@/lib/page";
import { agencySchema, jsonLd } from "@/lib/schema";

export async function generateMetadata({ params }: PageProps) {
  const { locale, t } = await load(params);
  return pageMeta({ locale, path: "/contact/", title: t.contactPage.title, description: t.contactPage.description, full: true });
}

export default async function Page({ params }: PageProps) {
  const { locale, t, ar } = await load(params);
  const x = t.contactPage;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd([agencySchema(locale)]) }} />
      <PageIntro h1={x.h1} text={x.text} trail={[[t.nav.contact]]} locale={locale} t={t} />
      <Contact locale={locale} t={t} />
      <section className="shell py-14 lg:py-24">
        <AccentHeading text={x.office} className="mb-8" />
        <PointMap lat={site.geo.lat} lng={site.geo.lng} name={ar ? "امبالا للعقارات" : site.name} note={site.address[locale]} link={site.map} zoom={14} t={t.map} />
      </section>
    </>
  );
}
