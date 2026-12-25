import Image from "next/image";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { fill } from "@/i18n/fill";
import { AccentHeading } from "@/components/ui/AccentHeading";
import type { SearchRow } from "@/lib/data";
import { mediaUrl } from "@/lib/media";
import { AskButton } from "@/components/chat/AskButton";
import { SearchBar } from "./SearchBar";

export function Hero({ image, credit, rows, locale, t }: { image: string; credit: string; rows: SearchRow[]; locale: Locale; t: Dictionary }) {
  return (
    <section className="px-2.5 sm:px-4">
      <div className="relative isolate mx-auto flex min-h-[max(43rem,calc(100svh-5.75rem))] max-w-[112rem] flex-col justify-between overflow-hidden rounded-panel bg-[#a9c8e2] p-2.5 sm:p-5 lg:min-h-[min(calc(100svh-5.75rem),62rem)] lg:p-8">
        <Image src={mediaUrl(image)} alt="" fill preload fetchPriority="high" quality={80} sizes="(max-aspect-ratio: 16/9) 178vh, 100vw" className="-z-10 object-cover object-[62%_50%]" />
        {/* Lifts the sky behind the headline so ink text stays readable at every crop. */}
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[62%] bg-linear-to-b from-paper/80 via-paper/45 to-transparent" />
        <div className="gap-10 px-3 pt-7 sm:px-4 lg:flex lg:items-start lg:justify-between lg:pt-5">
          <AccentHeading as="h1" text={t.hero.h1} className="max-w-[9.5ch] shrink-0 lg:rtl:max-w-none lg:rtl:whitespace-nowrap text-[clamp(3.6rem,1.9rem+6.6vw,8.5rem)] leading-[0.94]" />
          <p className="mt-5 max-w-[30ch] text-lg leading-snug sm:text-xl lg:mt-7">{t.hero.sub}</p>
        </div>
        <div className="mt-24">
          <SearchBar ask={<AskButton label={t.chat.open} />} rows={rows} locale={locale} t={{ search: t.search, types: t.types, places: t.places }} />
        </div>
      </div>
      <p className="mx-auto max-w-[112rem] px-4 pt-3 text-[0.8125rem] text-muted">{fill(t.hero.credit, { name: credit })}</p>
    </section>
  );
}
