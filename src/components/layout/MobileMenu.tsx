"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { CurrencySwitch } from "./Controls";

interface Props {
  links: { key: string; label: string; href: string }[];
  labels: { menu: string; close: string; currency: string };
}

/** A native dialog gives us the focus trap, Escape key and inert background for free. */
export function MobileMenu({ links, labels }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();
  return (
    <div className="xl:hidden">
      <button type="button" aria-label={labels.menu} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()} className="grid size-11 place-items-center rounded-full bg-sand">
        <Menu aria-hidden className="size-5" strokeWidth={1.7} />
      </button>
      <dialog
        ref={dialog}
        aria-label={labels.menu}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-paper p-0 text-ink opacity-0 transition-opacity duration-300 open:opacity-100 starting:open:opacity-0"
      >
        <div className="flex min-h-full flex-col px-5 pt-4 pb-10 sm:px-8">
          <div className="flex items-center justify-between">
            <CurrencySwitch label={labels.currency} />
            <button type="button" aria-label={labels.close} onClick={close} className="grid size-11 place-items-center rounded-full bg-sand">
              <X aria-hidden className="size-5" strokeWidth={1.7} />
            </button>
          </div>
          <ul className="mt-8 grid gap-x-10 sm:grid-cols-2">
            {links.map((l) => (
              <li key={l.key} className="border-b border-line">
                <Link href={l.href} onClick={close} className="display block py-3 text-[1.75rem]">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </div>
  );
}
