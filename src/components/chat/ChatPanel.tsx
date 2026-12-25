"use client";

import { ArrowUp, RotateCcw, Square, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { WhatsAppLink } from "@/components/ui/Button";
import { Price } from "@/components/ui/UiProvider";
import type { Locale } from "@/i18n/config";
import { LIMITS, type Card } from "@/lib/finder/types";
import { whatsapp as link } from "@/lib/format";
import { mediaUrl } from "@/lib/media";
import type { ChatText } from "./text";
import { useChat, type Turn } from "./useChat";
import { ViewingForm } from "./ViewingForm";

const round = "grid size-11 shrink-0 place-items-center rounded-full transition-colors";

/** The conversation. A side panel on larger screens, the whole screen on a phone. */
export default function ChatPanel({ open, onClose, whatsapp, locale, t }: { open: boolean; onClose: () => void; whatsapp: string; locale: Locale; t: ChatText }) {
  const c = t.chat, title = useId(), path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null), box = useRef<HTMLTextAreaElement>(null), log = useRef<HTMLDivElement>(null);
  const follow = useRef(true);
  const { turns, mode, send, stop, reset } = useChat(locale);
  const [draft, setDraft] = useState("");
  const last = turns.at(-1), busy = last?.role === "assistant" && last.busy;

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (!open) return d.close();
    if (d.open) return;
    // Phones get a true modal. On larger screens the page stays usable beside the panel.
    if (window.matchMedia("(width < 40rem)").matches) d.showModal(); else d.show();
    box.current?.focus();
  }, [open]);

  useEffect(() => {
    // Keeps the question at the top, so a long answer is read from its first line.
    const el = log.current, asked = el?.querySelector<HTMLElement>("li[data-you]:nth-last-child(-n + 2)");
    if (follow.current && el && asked) el.scrollTop += asked.getBoundingClientRect().top - el.getBoundingClientRect().top - 20;
  }, [turns]);

  const submit = (text: string) => {
    if (!text.trim() || busy) return;
    follow.current = true;
    setDraft("");
    void send(text.trim());
    box.current?.focus();
  };
  // Following a card on a phone should reveal the page behind it.
  const leave = () => { if (dialog.current?.matches(":modal")) onClose(); };

  const suggestions = /\/listing\/./.test(path) ? c.onHome : /\/projects\/./.test(path) ? c.onProject : c.suggestions;

  return (
    <dialog
      ref={dialog}
      aria-labelledby={title}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); onClose(); } }}
      className="fixed inset-0 z-50 m-0 h-dvh max-h-none w-full max-w-none bg-paper p-0 text-ink opacity-0 transition-[opacity,translate] duration-300 open:flex open:flex-col open:opacity-100 starting:open:translate-y-4 starting:open:opacity-0 sm:inset-auto sm:end-6 sm:bottom-6 sm:h-[min(44rem,calc(100dvh-3rem))] sm:w-[26rem] sm:overflow-hidden sm:rounded-panel sm:border sm:border-line sm:shadow-lift"
    >
      <header className="flex items-center gap-1 border-b border-line py-2.5 ps-5 pe-2.5">
        <h2 id={title} className="flex-1 text-[1.0625rem] font-semibold">{c.name}</h2>
        {turns.length > 0 && <button type="button" onClick={() => { reset(); box.current?.focus(); }} aria-label={c.restart} title={c.restart} className={`${round} hover:bg-sand`}><RotateCcw aria-hidden className="size-4.5" strokeWidth={1.7} /></button>}
        <button type="button" onClick={onClose} aria-label={c.close} className={`${round} hover:bg-sand`}><X aria-hidden className="size-5" strokeWidth={1.7} /></button>
      </header>

      <div
        ref={log} tabIndex={0} role="region" aria-label={c.name}
        onWheel={() => { follow.current = false; }} onTouchMove={() => { follow.current = false; }} onKeyDown={() => { follow.current = false; }}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6"
      >
        {turns.length === 0 ? (
          <div className="flex min-h-full flex-col">
            <AccentHeading as="p" text={c.hello} className="text-[2.5rem] rtl:text-[2.75rem]" />
            <p className="mt-3 text-ink/80">{c.intro}</p>
            <ul className="mt-auto space-y-2 pt-8">
              {suggestions.map((s) => (
                <li key={s}><button type="button" onClick={() => submit(s)} className="min-h-11 rounded-3xl border border-ink/20 px-4.5 py-2.5 text-start text-[0.9375rem] transition-colors hover:border-ink hover:bg-white">{s}</button></li>
              ))}
            </ul>
          </div>
        ) : (
          <ol className="space-y-6">
            {turns.map((turn) => (
              <li key={turn.id} data-you={turn.role === "user" || undefined} className={turn.role === "user" ? "flex justify-end" : ""}>
                {turn.role === "user" ? (
                  <p dir="auto" className="max-w-[85%] rounded-card rounded-ee-md bg-sand px-4 py-2.5 break-words whitespace-pre-line"><span className="sr-only">{c.you}: </span>{turn.text}</p>
                ) : <Reply turn={turn} whatsapp={whatsapp} onLeave={leave} locale={locale} t={t} />}
              </li>
            ))}
          </ol>
        )}
      </div>
      {/* Read out once a reply is complete, not word by word. */}
      <p role="status" className="sr-only">{last?.role === "assistant" ? (busy ? c.thinking : [last.text, ...last.cards.map((x) => `${x.title}, ${x.place}`), last.problem && c[last.problem]].filter(Boolean).join(". ")) : ""}</p>

      <div className="border-t border-line px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <form onSubmit={(e) => { e.preventDefault(); submit(draft); }} className="flex items-end gap-2 rounded-3xl border border-ink/45 bg-white p-1 ps-4 focus-within:border-ink focus-within:ring-1 focus-within:ring-ink">
          <textarea
            ref={box} rows={1} value={draft} maxLength={LIMITS.chars} dir={draft ? "auto" : undefined} aria-label={c.label} placeholder={c.placeholder} enterKeyHint="send"
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(draft); } }}
            className="field-sizing-content max-h-32 min-h-11 min-w-0 flex-1 resize-none bg-transparent py-2.5 text-base leading-6 outline-none placeholder:text-muted rtl:text-right"
          />
          {busy
            ? <button type="button" onClick={stop} aria-label={c.stop} className={`${round} bg-ink text-paper`}><Square aria-hidden className="size-3.5 fill-current" /></button>
            : <button type="submit" aria-label={c.send} aria-disabled={!draft.trim()} className={`${round} ${draft.trim() ? "bg-clay-deep text-white hover:bg-ink" : "bg-sand text-ink/75"}`}><ArrowUp aria-hidden className="size-5" strokeWidth={2} /></button>}
        </form>
        <p className="px-2 pt-2 text-center text-[0.75rem] leading-snug text-muted">{mode === "demo" ? c.demo : mode === "down" ? c.down : c.note}</p>
      </div>
    </dialog>
  );
}

function Reply({ turn: r, whatsapp, onLeave, locale, t }: { turn: Extract<Turn, { role: "assistant" }>; whatsapp: string; onLeave: () => void; locale: Locale; t: ChatText }) {
  const c = t.chat;
  const [asked, setAsked] = useState<string | null>(null);
  const waiting = r.busy && !r.text && !r.cards.length;
  return (
    <div className="space-y-4">
      {waiting && <p aria-hidden className="animate-pulse text-muted">{c.thinking}</p>}
      {r.text && <p dir="auto" className="leading-relaxed break-words whitespace-pre-line"><span className="sr-only">{c.ai}: </span>{r.text.replace(/\*\*/g, "")}</p>}
      {r.cards.length > 0 && (
        <ul className="space-y-3">
          {r.cards.map((x) => (
            <li key={x.ref} className="space-y-3">
              <CardRow card={x} open={asked === x.ref} onView={() => setAsked(asked === x.ref ? null : x.ref)} onLeave={onLeave} label={c.view} />
              {asked === x.ref && <ViewingForm card={x} preset={{}} locale={locale} t={t} />}
            </li>
          ))}
        </ul>
      )}
      {r.more && <Link href={r.more} onClick={onLeave} className="inline-block py-1 font-medium underline decoration-ink/30 underline-offset-4 hover:decoration-ink">{c.more}</Link>}
      {r.links.map((l) => <Link key={l.path} href={l.path} onClick={onLeave} className="inline-block py-1 font-medium underline decoration-ink/30 underline-offset-4 hover:decoration-ink">{l.label}</Link>)}
      {r.viewing && <ViewingForm key={JSON.stringify(r.viewing)} card={r.viewing.card} preset={r.viewing.preset} locale={locale} t={t} />}
      {r.problem && <p>{c[r.problem]}</p>}
      {r.handoff ? <WhatsAppLink href={link(r.handoff.phone, r.handoff.text)} className="w-full">{c.handoff}</WhatsAppLink>
        : r.problem && <WhatsAppLink href={whatsapp} className="w-full">{c.team}</WhatsAppLink>}
    </div>
  );
}

function CardRow({ card: x, open, onView, onLeave, label }: { card: Card; open: boolean; onView: () => void; onLeave: () => void; label: string }) {
  return (
    <article className="overflow-hidden rounded-card bg-white shadow-card">
      <Link href={x.path} onClick={onLeave} className="group flex gap-3.5 p-2.5 pb-2">
        <span className="relative block h-26 w-28 shrink-0 overflow-hidden rounded-2xl bg-sand">
          <Image src={mediaUrl(x.image)} alt="" fill sizes="7rem" quality={70} className="object-cover" />
        </span>
        <span className="min-w-0 flex-1 self-center">
          <span className="flex font-medium underline-offset-4 group-hover:underline"><span dir="auto" className="truncate">{x.title}</span></span>
          <span className="block truncate text-[0.875rem] text-muted">{x.place}</span>
          <span className="price mt-1 block text-[1.125rem]">
            {x.prefix && <span className="me-1 font-sans text-[0.8125rem] font-normal text-muted">{x.prefix}</span>}<Price aed={x.price} />{x.suffix && <span className="ms-1 font-sans text-[0.8125rem] font-normal text-muted">{x.suffix}</span>}
          </span>
          {x.facts.length > 0 && <span className="block truncate text-[0.875rem] text-ink/75">{x.facts.join(" · ")}</span>}
        </span>
      </Link>
      <button type="button" aria-expanded={open} aria-label={`${label}: ${x.title}, ${x.place}`} onClick={onView} className="min-h-11 w-full border-t border-line px-4 text-[0.9375rem] font-medium text-palm transition-colors hover:bg-cream">{label}</button>
    </article>
  );
}
