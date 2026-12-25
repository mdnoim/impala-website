import type { Accent, Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Breadcrumbs, type Crumb } from "./Breadcrumbs";

/** The opening of a page without a photo: a large heading with a short line beside it. */
export function PageIntro({ h1, text, trail, locale, t, children }: { h1: Accent; text: string; trail: Crumb[]; locale: Locale; t: Pick<Dictionary, "common">; children?: React.ReactNode }) {
  return (
    <header className="shell pt-6 pb-10 lg:pt-10 lg:pb-14">
      <Breadcrumbs trail={trail} locale={locale} t={t} />
      <div className="mt-8 grid gap-6 lg:mt-12 lg:grid-cols-[1.5fr_1fr] lg:items-end">
        <AccentHeading as="h1" text={h1} className="max-w-[16ch] text-[clamp(2.9rem,1.8rem+4.4vw,6rem)]" />
        <div className="lg:justify-self-end">
          <p className="max-w-[40ch] text-lg text-ink/75">{text}</p>
          {children}
        </div>
      </div>
    </header>
  );
}
