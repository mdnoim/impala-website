import type { Dictionary } from "@/i18n";

export type ChatText = { chat: Omit<Dictionary["chat"], "basic">; enquiry: Dictionary["enquiry"] };

/** The panel's wording, without the replies that only the server writes. */
export function chatText(chat: Dictionary["chat"]): ChatText["chat"] {
  const rest: Partial<Dictionary["chat"]> = { ...chat };
  delete rest.basic;
  return rest as ChatText["chat"];
}
