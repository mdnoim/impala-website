import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Areas } from "@/components/home/Areas";
import { Contact } from "@/components/home/Contact";
import { Featured } from "@/components/home/Featured";
import { Hero } from "@/components/home/Hero";
import { Insights } from "@/components/home/Insights";
import { OffPlan } from "@/components/home/OffPlan";
import { Services } from "@/components/home/Services";
import { Team } from "@/components/home/Team";
import { Why } from "@/components/home/Why";
import { dictionary } from "@/i18n";
import { href, isLocale } from "@/i18n/config";
import { getAgents, getAreas, getHome, getListings, getSearchIndex, getServices, toHome } from "@/lib/data";
import { agencySchema, jsonLd, listingSchema } from "@/lib/schema";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { title, description } = dictionary(locale).meta;
  return {
    title,
    description,
    alternates: { canonical: href(locale, "/"), languages: { en: "/", ar: "/ar/", "x-default": "/" } },
    openGraph: { title, description, url: href(locale, "/"), siteName: "Impala Real Estate", locale: locale === "ar" ? "ar_AE" : "en_AE", type: "website", images: [{ url: "/og-brand.jpg", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image" },
  };
}

export default async function Home({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = dictionary(locale);
  const [home, listings, areas, agents, services, rows] = await Promise.all([getHome(), getListings(), getAreas(), getAgents(), getServices(), getSearchIndex()]);

  const homes: Record<string, number> = {};
  for (const l of listings) homes[l.area] = (homes[l.area] ?? 0) + 1;
  const counts = { sale: listings.filter((l) => l.purpose === "sale").length, rent: listings.filter((l) => l.purpose === "rent").length };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd([agencySchema(locale), ...home.listings.map(listingSchema)]) }} />
      <Hero image={home.hero.image} credit={home.hero.credit} rows={rows} locale={locale} t={t} />
      <Featured listings={home.listings.map(toHome)} counts={counts} locale={locale} t={t} />
      <OffPlan projects={home.projects} locale={locale} t={t} />
      <Areas areas={areas.filter((a) => a.home && a.image)} homes={homes} dubaiImage={home.dubaiImage} locale={locale} t={t} />
      <Services services={services} locale={locale} t={t} />
      <Why image={home.why.image} credit={home.why.credit} locale={locale} t={t} />
      <Team agents={agents.filter((a) => a.home)} locale={locale} t={t} />
      <Insights articles={home.insights} agents={agents} image={home.insightsImage} locale={locale} t={t} />
      <Contact locale={locale} t={t} />
    </>
  );
}
