"use client";

import { useEffect, useState } from "react";
import { BrandIcon } from "@/components/ui/icons";

/** Waits until the visitor has scrolled a little, so it never sits on top of the hero search. */
export function WhatsAppButton({ href, label }: { href: string; label: string }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const check = () => setShown(window.scrollY > 260);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);
  return (
    <aside aria-label={label}>
      <a
        href={href}
        target="_blank"
        rel="noopener"
        aria-label={label}
        className={`fixed end-4 bottom-4 z-40 grid size-14 place-items-center rounded-full bg-palm text-paper shadow-lift ring-2 ring-paper/70 transition-[background-color,scale,opacity,translate,visibility] duration-300 hover:scale-105 hover:bg-palm-deep sm:end-6 sm:bottom-6 ${shown ? "" : "invisible translate-y-4 opacity-0"}`}
      >
        <BrandIcon name="whatsapp" className="size-6.5" />
      </a>
    </aside>
  );
}
