"use client";

import { useId, useState } from "react";
import type { Dictionary } from "@/i18n";
import { BrandIcon } from "@/components/ui/icons";
import { fill } from "@/i18n/fill";
import { whatsapp } from "@/lib/format";

/** Composes a WhatsApp message. Nothing is stored or sent until the visitor sends it themselves. */
export function ContactForm({ t, phone }: { t: Dictionary["contact"]; phone: string }) {
  const id = useId();
  const [topics, setTopics] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const toggle = (v: string) => setTopics((now) => (now.includes(v) ? now.filter((x) => x !== v) : [...now, v]));

  const text = [topics.length ? fill(t.greeting, { topics: topics.join(t.separator) }) : "", message.trim()].filter(Boolean).join("\n");

  return (
    <div className="rounded-panel bg-paper p-6 shadow-card sm:p-8">
      <fieldset>
        <legend className="font-medium">{t.topic}</legend>
        <div className="mt-3.5 flex flex-wrap gap-2">
          {t.topics.map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={topics.includes(v)}
              onClick={() => toggle(v)}
              className={`min-h-11 rounded-full border px-4.5 text-[0.9375rem] transition-colors duration-200 ${topics.includes(v) ? "border-ink bg-ink text-paper" : "border-ink/20 hover:border-ink"}`}
            >
              {v}
            </button>
          ))}
        </div>
      </fieldset>
      <label htmlFor={id} className="mt-7 block font-medium">{t.message}</label>
      <textarea
        id={id}
        rows={3}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder={t.placeholder}
        className="mt-3 block w-full resize-y rounded-2xl border border-ink/45 bg-white px-4 py-3.5 placeholder:text-muted"
      />
      <a
        href={whatsapp(phone, text || undefined)}
        target="_blank"
        rel="noopener"
        className="mt-5 flex min-h-14 items-center justify-center gap-3 rounded-full bg-palm px-7 text-base font-medium text-paper transition-colors duration-300 hover:bg-ink"
      >
        <BrandIcon name="whatsapp" className="size-5" />
        {t.send}
      </a>
    </div>
  );
}
