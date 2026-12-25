import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/i18n";
import { href, type Locale } from "@/i18n/config";
import { CurrencySwitch, LanguageLink, SavedLink } from "./Controls";
import { MobileMenu } from "./MobileMenu";
import { navKeys, navLabel, paths } from "./nav";

export function Header({ locale, t }: { locale: Locale; t: Dictionary }) {
  const links = navKeys.map((k) => ({ key: k, label: navLabel(t, k), href: href(locale, paths[k]) }));
  return (
    <header className="sticky top-0 z-50 bg-paper/92 backdrop-blur-md">
      <div className="mx-auto flex h-19 max-w-[96rem] items-center justify-between gap-4 px-4 sm:px-6">
        <Link href={href(locale, "/")} aria-label={t.nav.home} className="relative block h-15 w-19.5 shrink-0">
          <Image src="/logo.svg" alt="" fill unoptimized preload className="object-contain" />
        </Link>

        <nav aria-label={t.nav.main} className="hidden xl:block">
          <ul className="flex items-center gap-x-0.5">
            {links.slice(0, -1).map((l) => (
              <li key={l.key}>
                <Link href={l.href} className="block rounded-full px-2.5 py-2 text-[0.875rem] transition-colors duration-200 hover:bg-sand">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <LanguageLink locale={locale} label={t.nav.otherLanguage} />
          <div className="hidden sm:block">
            <CurrencySwitch label={t.nav.currency} />
          </div>
          <SavedLink href={href(locale, "/saved/")} label={t.nav.saved} />
          <Link href={links[links.length - 1].href} className="hidden rounded-full bg-ink px-5 py-2.5 text-[0.875rem] font-medium text-paper transition-colors duration-300 hover:bg-clay-deep md:block">
            {t.nav.contact}
          </Link>
          <MobileMenu links={links} labels={{ menu: t.nav.menu, close: t.nav.close, currency: t.nav.currency }} />
        </div>
      </div>
    </header>
  );
}
