"use client";

import { MessageSquareText } from "lucide-react";
import { openChat } from "./open";

/** Opens the assistant from inside a page. Sits beside the search tabs on the homepage. */
export function AskButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={(e) => openChat(e.currentTarget)} aria-label={label} aria-haspopup="dialog" className="ms-auto flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full bg-white/60 px-3 text-[0.9375rem] font-medium transition-colors duration-200 hover:bg-white sm:px-5">
      <MessageSquareText aria-hidden className="size-4.5 text-clay-deep" strokeWidth={1.8} />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
