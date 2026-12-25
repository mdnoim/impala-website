"use client";

import { useId, useState } from "react";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { fill } from "@/i18n/fill";
import { WhatsAppLink } from "@/components/ui/Button";
import { date, whatsapp } from "@/lib/format";

const field = "mt-1.5 block h-12 w-full rounded-xl border border-ink/45 bg-white px-3.5 text-base";

/** Writes the message for the visitor. A viewing is a request until the advisor confirms it. */
export function Enquiry({ subject, agent, phone, title, link, locale, t }: { subject: string; agent: string; phone: string; title: string; link: string; locale: Locale; t: Dictionary["enquiry"] }) {
  const id = useId();
  const [viewing, setViewing] = useState(false);
  const [name, setName] = useState("");
  const [day, setDay] = useState("");
  const [time, setTime] = useState("");
  const [message, setMessage] = useState("");

  const when = [day && date(day, locale), time].filter(Boolean).join(locale === "ar" ? "، " : ", ");
  const text = [
    fill(viewing ? t.textView : t.textAsk, { agent, subject }), link,
    viewing && when && fill(t.when, { when }), message.trim(), name.trim() && fill(t.from, { name: name.trim() }),
  ].filter(Boolean).join("\n");

  return (
    <div>
      <h2 className="text-[1.1875rem] font-semibold">{title}</h2>
      <div role="group" aria-label={t.mode} className="mt-4 grid grid-cols-2 rounded-full bg-sand p-1 text-[0.9375rem] font-medium">
        {[t.question, t.viewing].map((label, i) => (
          <button key={label} type="button" aria-pressed={viewing === Boolean(i)} onClick={() => setViewing(Boolean(i))} className={`min-h-10 rounded-full px-2 transition-colors ${viewing === Boolean(i) ? "bg-paper shadow-sm" : "text-ink/75 hover:text-ink"}`}>{label}</button>
        ))}
      </div>
      <div className="mt-5 space-y-4 text-[0.9375rem]">
        <label className="block font-medium">{t.name} <span className="font-normal text-muted">{t.optional}</span>
          <input type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={field} />
        </label>
        {viewing && (
          <div className="grid grid-cols-2 gap-3">
            <label className="block font-medium">{t.date}
              <input type="date" value={day} onChange={(e) => setDay(e.target.value)} className={field} />
            </label>
            <label className="block font-medium">{t.time}
              <select value={time} onChange={(e) => setTime(e.target.value)} className={field}>
                <option value="" />
                {t.times.map((x) => <option key={x}>{x}</option>)}
              </select>
            </label>
          </div>
        )}
        <label htmlFor={`${id}m`} className="block font-medium">{t.message} <span className="font-normal text-muted">{t.optional}</span></label>
        <textarea id={`${id}m`} rows={2} value={message} placeholder={t.placeholder} onChange={(e) => setMessage(e.target.value)} className="-mt-2.5 block w-full resize-y rounded-xl border border-ink/45 bg-white px-3.5 py-3 text-base placeholder:text-muted" />
      </div>
      <WhatsAppLink href={whatsapp(phone, text)} className="mt-5 w-full">{t.send}</WhatsAppLink>
      <p className="mt-3 text-[0.8125rem] leading-relaxed text-muted">{viewing ? t.note : t.noteAsk}</p>
    </div>
  );
}
