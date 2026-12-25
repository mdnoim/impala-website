import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/i18n";
import { href, type Locale } from "@/i18n/config";
import { fill } from "@/i18n/fill";
import site from "@/data/site.json";
import { navLabel, paths, type NavKey } from "./nav";

const property: NavKey[] = ["buy", "rent", "offPlan", "prime", "commercial", "areas"];
const company: NavKey[] = ["about", "team", "services", "mortgages", "insights", "contact"];

export function Footer({ locale, t }: { locale: Locale; t: Dictionary }) {
  const f = t.footer;
  const nav = (keys: NavKey[]) => keys.map((k) => ({ label: navLabel(t, k), href: href(locale, paths[k]) }));
  const columns = [
    { title: f.property, links: nav(property) },
    { title: f.company, links: [...nav(company), { label: t.nav.valuation, href: href(locale, "/valuation/") }] },
    {
      title: f.legal,
      links: (["privacy", "terms", "cookies", "complaints"] as const).map((k) => ({ label: f[k], href: href(locale, `/legal/${k}/`) })),
    },
  ];
  const social = [
    ["Instagram", site.social.instagram], ["LinkedIn", site.social.linkedin], ["Facebook", site.social.facebook],
    ["Bayut", site.social.bayut], ["Property Finder", site.social.propertyfinder],
  ];

  return (
    <footer className="on-dark bg-ink text-paper">
      <div className="shell grid gap-12 pt-16 pb-10 lg:grid-cols-[1.3fr_2fr] lg:pt-20">
        <div>
          <Image src="/logo.svg" alt={site.name} width={156} height={120} unoptimized className="-ms-6 brightness-0 invert" />
          <p className="mt-4 max-w-[26ch] text-lg leading-snug text-paper/85">{f.tagline}</p>
          <address className="mt-6 space-y-1.5 text-[0.9375rem] text-paper/75 not-italic">
            <p className="max-w-[34ch]">{site.address[locale]}</p>
            <p><a className="inline-block py-0.5 hover:text-paper" href={`tel:${site.phone}`}><bdi dir="ltr">{site.phoneDisplay}</bdi></a></p>
            <p><a className="inline-block py-0.5 hover:text-paper" href={`mailto:${site.email}`}>{site.email}</a></p>
          </address>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
          {columns.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <p className="text-sm text-paper/60">{c.title}</p>
              <ul className="mt-4 space-y-1">
                {c.links.map((l) => (
                  <li key={l.href}><Link href={l.href} className="inline-block py-1 text-[0.9375rem] text-paper/90 underline-offset-4 hover:underline">{l.label}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
          <div>
            <p className="text-sm text-paper/60">{f.follow}</p>
            <ul className="mt-4 space-y-1">
              {social.map(([name, url]) => (
                <li key={name}><a href={url} target="_blank" rel="noopener" className="inline-block py-1 text-[0.9375rem] text-paper/90 underline-offset-4 hover:underline">{name}</a></li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="shell flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-paper/15 pt-6 pb-24 text-sm text-paper/65 sm:pb-8 sm:pe-28">
        <p>© 2026 {site.name}</p>
        <p>{fill(f.licence, { a: site.tradeLicence, b: site.brokerLicence })}</p>
      </div>
    </footer>
  );
}
