import type { Metadata } from "next";
import { href, type Locale } from "@/i18n/config";

/** Title, description, language alternates and share image for one page. */
export function pageMeta({ locale, path, title, description, image, full = false }: { locale: Locale; path: string; title: string; description: string; image?: string; full?: boolean }): Metadata {
  const name = locale === "ar" ? "امبالا للعقارات" : "Impala Real Estate";
  const t = full ? title : `${title} | ${name}`;
  return {
    title: t,
    description,
    alternates: { canonical: href(locale, path), languages: { en: path, ar: `/ar${path}`, "x-default": path } },
    openGraph: { title: t, description, url: href(locale, path), siteName: "Impala Real Estate", locale: locale === "ar" ? "ar_AE" : "en_AE", type: "website", images: [image ? { url: image } : { url: "/og-brand.jpg", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image" },
  };
}
