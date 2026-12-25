import type { Accent } from "@/i18n";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { WhatsAppLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Motion";

/** A closing invitation: a WhatsApp message, or with `page` a link to another page. */
export function AskBand({ title, text, cta, href, page, children }: { title: Accent; text: string; cta: string; href: string; page?: boolean; children?: React.ReactNode }) {
  return (
    <section className="px-2.5 pb-4 sm:px-4">
      <Reveal className="on-dark mx-auto grid max-w-[112rem] gap-8 rounded-panel bg-palm px-6 py-14 text-paper [--accent:var(--color-rose)] sm:px-10 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:px-14 lg:py-20">
        <AccentHeading text={title} className="max-w-[16ch]" />
        <div>
          <p className="max-w-[46ch] text-lg text-paper/85">{text}</p>
          <div className="mt-7 flex flex-wrap gap-3">{page ? <ArrowLink dark href={href}>{cta}</ArrowLink> : <WhatsAppLink tone="paper" href={href}>{cta}</WhatsAppLink>}{children}</div>
        </div>
      </Reveal>
    </section>
  );
}
