import ar from "./ar";
import en, { type Dictionary } from "./en";
import type { Locale } from "./config";

export const dictionary = (locale: Locale): Dictionary => (locale === "ar" ? ar : en);
export type { Accent, Dictionary } from "./en";
