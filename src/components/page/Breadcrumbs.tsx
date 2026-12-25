import Link from "next/link";
import type { Dictionary } from "@/i18n";
import { href, type Locale } from "@/i18n/config";

export type Crumb = [label: string, path?: string];

export function Breadcrumbs({ trail, locale, t, className = "text-muted" }: { trail: Crumb[]; locale: Locale; t: Pick<Dictionary, "common">; className?: string }) {
  return (
    <nav aria-label={t.common.breadcrumb} className={`text-[0.875rem] ${className}`}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {([[t.common.home, "/"], ...trail] as Crumb[]).map(([label, path], i, all) => (
          <li key={label} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden>/</span>}
            {path && i < all.length - 1 ? <Link href={href(locale, path)} className="py-1 underline-offset-4 hover:underline">{label}</Link> : <span aria-current="page"><bdi>{label}</bdi></span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
