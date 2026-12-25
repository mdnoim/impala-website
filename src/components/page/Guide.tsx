import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import type { Block, Section } from "@/lib/types";
import { English, Prose } from "./Prose";

/** Long reading: contents on the side, text at a comfortable width. The text exists in English only. */
export function Guide({ intro, sections, locale, t, children }: { intro: Block[]; sections: Section[]; locale: Locale; t: Pick<Dictionary, "common">; children?: React.ReactNode }) {
  const list = (
    <ol className="space-y-1 text-[0.9375rem]">
      {sections.map((s) => <li key={s.id}><a href={`#${s.id}`} className="block py-1.5 leading-snug text-ink/75 underline-offset-4 hover:text-ink hover:underline">{s.title}</a></li>)}
    </ol>
  );
  const lang = locale === "ar" ? { lang: "en", dir: "ltr" as const } : {};
  return (
    <div className="grid gap-10 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-20">
      <nav aria-label={t.common.onThisPage} className="max-lg:hidden">
        <div className="sticky top-28 max-h-[calc(100svh-9rem)] overflow-y-auto">
          <p className="mb-3 font-medium">{t.common.onThisPage}</p>
          <div {...lang}>{list}</div>
        </div>
      </nav>
      <div className="max-w-[44rem] min-w-0">
        <details className="mb-9 rounded-card bg-sand px-5 py-4 lg:hidden">
          <summary className="cursor-pointer font-medium">{t.common.onThisPage}</summary>
          <div {...lang} className="mt-3">{list}</div>
        </details>
        <English locale={locale} note={t.common.english}>
          {intro.length > 0 && <Prose blocks={intro} locale={locale} size="text-[1.1875rem]" />}
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-28 pt-12 first:pt-0">
              <h2 className="display display-sm mb-5 text-[clamp(1.7rem,1.3rem+1.3vw,2.25rem)] leading-[1.15]">{s.title}</h2>
              <Prose blocks={s.blocks} locale={locale} />
            </section>
          ))}
        </English>
        {children}
      </div>
    </div>
  );
}
