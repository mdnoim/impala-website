"use client";

import { MessageSquareText } from "lucide-react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ASK } from "@/components/chat/open";
import type { ChatText } from "@/components/chat/text";
import { BrandIcon } from "@/components/ui/icons";
import type { Locale } from "@/i18n/config";

// Loaded on the first click, so the chat costs nothing until someone wants it.
const ChatPanel = dynamic(() => import("@/components/chat/ChatPanel"), { ssr: false });

/** The assistant and WhatsApp, one tap away. On the homepage they wait until the hero search has scrolled off. */
export function FloatingActions({ whatsapp, label, locale, t }: { whatsapp: string; label: string; locale: Locale; t: ChatText }) {
  const home = /^\/(?:ar|en)?\/?$/.test(usePathname());
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const check = () => setScrolled(window.scrollY > 260);
    const ask = (e: Event) => {
      opener.current = (e as CustomEvent<HTMLElement>).detail;
      setUsed(true);
      setOpen(true);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener(ASK, ask);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener(ASK, ask);
    };
  }, []);

  const shown = (scrolled || !home) && !open;
  return (
    <aside aria-label={`${t.chat.name}, WhatsApp`}>
      <div className={`fixed end-4 bottom-4 z-40 flex items-center gap-2.5 transition-[opacity,translate,visibility] duration-300 sm:end-6 sm:bottom-6 ${shown ? "" : "invisible translate-y-4 opacity-0"}`}>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={(e) => { opener.current = e.currentTarget; setUsed(true); setOpen(true); }}
          className="flex h-14 items-center gap-2.5 rounded-full bg-ink ps-5 pe-6 font-medium text-paper shadow-lift ring-2 ring-paper/70 transition-colors duration-300 hover:bg-clay-deep"
        >
          <MessageSquareText aria-hidden className="size-5" strokeWidth={1.7} />
          {t.chat.open}
        </button>
        <a href={whatsapp} target="_blank" rel="noopener" aria-label={label} className="grid size-14 place-items-center rounded-full bg-palm text-paper shadow-lift ring-2 ring-paper/70 transition-colors duration-300 hover:bg-palm-deep">
          <BrandIcon name="whatsapp" className="size-6.5" />
        </a>
      </div>
      {used && (
        <ChatPanel open={open} onClose={() => { setOpen(false); window.setTimeout(() => opener.current?.focus(), 80); /* once it is visible again */ }} whatsapp={whatsapp} locale={locale} t={t} />
      )}
    </aside>
  );
}
