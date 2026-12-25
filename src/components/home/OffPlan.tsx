import type { Dictionary } from "@/i18n";
import { href, type Locale } from "@/i18n/config";
import { ProjectCard } from "@/components/cards/ProjectCard";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { Reveal } from "@/components/ui/Motion";
import type { Project } from "@/lib/types";
import { Rail } from "./Rail";

export function OffPlan({ projects, locale, t }: { projects: Project[]; locale: Locale; t: Dictionary }) {
  const o = t.offPlan;
  return (
    <section className="px-2.5 sm:px-4">
      <div className="on-dark mx-auto max-w-[112rem] overflow-hidden rounded-panel bg-palm py-16 text-paper [--accent:var(--color-rose)] lg:py-24">
        <Reveal className="grid gap-6 px-6 sm:px-10 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:px-14">
          <AccentHeading text={o.h2} className="max-w-[14ch]" />
          <div className="lg:justify-self-end">
            <p className="mb-6 max-w-[40ch] text-lg text-paper/85">{o.text}</p>
            <ArrowLink dark href={href(locale, "/off-plan/")}>{o.all}</ArrowLink>
          </div>
        </Reveal>
        <div className="mt-12 lg:mt-16">
          <Rail label={o.list} prev={o.prev} next={o.next}>
            {projects.map((p) => (
              <li key={p.slug} className="w-[min(78vw,20.5rem)] shrink-0 snap-start">
                <ProjectCard tone="dark" project={p} locale={locale} t={t} />
              </li>
            ))}
          </Rail>
        </div>
        <p className="mt-8 px-6 text-[0.8125rem] text-paper/70 sm:px-10 lg:px-14">{o.renders}</p>
      </div>
    </section>
  );
}
