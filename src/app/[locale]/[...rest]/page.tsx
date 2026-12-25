import type { Metadata } from "next";
import Link from "next/link";
import { dictionary } from "@/i18n";
import { href, isLocale } from "@/i18n/config";

export const metadata: Metadata = { robots: { index: false } };

/** Stands in for pages that have not been built yet. Remove once the last page is in place. */
export default async function Soon({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "en";
  const t = dictionary(locale).soon;
  return (
    <section className="shell grid min-h-[60vh] content-center justify-items-start py-24">
      <h1 className="display h-section">{t.title}</h1>
      <p className="mt-5 max-w-md text-lg text-muted">{t.text}</p>
      <Link href={href(locale, "/")} className="mt-8 rounded-full bg-ink px-6 py-3.5 text-[0.9375rem] font-medium text-paper transition-colors hover:bg-clay-deep">
        {t.back}
      </Link>
    </section>
  );
}
