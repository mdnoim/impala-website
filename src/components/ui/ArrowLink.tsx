import { ArrowRight } from "lucide-react";
import Link from "next/link";

export function ArrowLink({ href, children, dark = false }: { href: string; children: React.ReactNode; dark?: boolean }) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-3 rounded-full border py-2 ps-5 pe-2 text-[0.9375rem] font-medium transition-colors duration-300 ${
        dark ? "border-paper/30 text-paper hover:border-paper" : "border-ink/15 text-ink hover:border-ink"
      }`}
    >
      {children}
      <span className={`grid size-8 place-items-center rounded-full transition-colors duration-300 ${dark ? "bg-paper text-palm" : "bg-ink text-paper group-hover:bg-clay-deep"}`}>
        <ArrowRight aria-hidden className="flip-rtl size-4" strokeWidth={1.75} />
      </span>
    </Link>
  );
}
