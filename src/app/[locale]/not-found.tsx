import Link from "next/link";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { dictionary } from "@/i18n";
import { href, locales } from "@/i18n/config";

/** This page isn't told which language it is in, so it holds both and shows the one that matches. */
export default function NotFound() {
  return (
    <>
      <title>{locales.map((l) => dictionary(l).notFound.title).join(" · ")}</title>
      {locales.map((locale) => {
        const t = dictionary(locale).notFound;
        return (
          <section key={locale} className={`shell grid min-h-[65vh] content-center justify-items-start py-24 ${locale === "ar" ? "in-[html[lang=en]]:hidden" : "in-[html[lang=ar]]:hidden"}`}>
            <AccentHeading as="h1" text={t.h1} className="max-w-[12ch] text-[clamp(2.9rem,1.8rem+4.4vw,6rem)]" />
            <p className="mt-6 max-w-[42ch] text-lg text-muted">{t.text}</p>
            <div className="mt-9 flex flex-wrap items-center gap-5">
              <ArrowLink href={href(locale, "/buy/")}>{t.buy}</ArrowLink>
              <Link href={href(locale, "/")} className="py-2 underline decoration-ink/30 underline-offset-4 hover:decoration-ink">{t.home}</Link>
            </div>
          </section>
        );
      })}
    </>
  );
}
