"use client";

import { useState } from "react";
import { WhatsAppLink } from "@/components/ui/Button";
import type { Locale } from "@/i18n/config";
import { fill } from "@/i18n/fill";
import type { Card, ViewingPreset } from "@/lib/finder/types";
import { date, whatsapp } from "@/lib/format";
import type { ChatText } from "./text";

const field = "mt-1 block h-11 w-full rounded-xl border border-ink/45 bg-white px-3 text-base";
const today = () => new Date(Date.now() + 4 * 3600_000).toISOString().slice(0, 10); // the date in the UAE

/** A viewing request in the visitor's own words. Nothing is booked until the advisor answers. */
export function ViewingForm({ card, preset, locale, t }: { card: Card; preset: ViewingPreset; locale: Locale; t: ChatText }) {
  const e = t.enquiry;
  const [name, setName] = useState(preset.name ?? "");
  const [day, setDay] = useState(preset.day && preset.day >= today() ? preset.day : "");
  const [time, setTime] = useState(preset.time === undefined ? "" : (e.times[preset.time] ?? ""));

  const when = [day && date(day, locale), time].filter(Boolean).join(locale === "ar" ? "، " : ", ");
  const text = [fill(e.textView, { agent: card.advisor.name, subject: card.subject }), `https://impalarealestate.com${card.path}`, when && fill(e.when, { when }), name.trim() && fill(e.from, { name: name.trim() })].filter(Boolean).join("\n");

  return (
    <div role="group" aria-label={`${t.chat.viewTitle}: ${card.title}`} className="rounded-card bg-cream p-4 text-[0.9375rem]">
      <p className="font-semibold">{t.chat.viewTitle}</p>
      <p className="mt-0.5 text-ink/75"><bdi>{card.title}</bdi>{locale === "ar" ? "، " : ", "}<bdi>{card.place}</bdi></p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <label className="block font-medium">{e.date}<input type="date" min={today()} value={day} onChange={(x) => setDay(x.target.value)} className={field} /></label>
        <label className="block font-medium">{e.time}
          <select value={time} onChange={(x) => setTime(x.target.value)} className={field}><option value="" />{e.times.map((x) => <option key={x}>{x}</option>)}</select>
        </label>
        <label className="col-span-2 block font-medium">{e.name} <span className="font-normal text-ink/75">{e.optional}</span><input type="text" autoComplete="name" value={name} onChange={(x) => setName(x.target.value)} className={field} /></label>
      </div>
      <WhatsAppLink href={whatsapp(card.advisor.phone, text)} className="mt-4 w-full">{e.send}</WhatsAppLink>
      <p className="mt-2.5 text-[0.8125rem] leading-relaxed text-ink/75">{e.note}</p>
    </div>
  );
}
