export const ASK = "impala:ask";

/** Tells the floating launcher to open the chat, and which control to return focus to afterwards. */
export const openChat = (from: HTMLElement) => window.dispatchEvent(new CustomEvent<HTMLElement>(ASK, { detail: from }));
