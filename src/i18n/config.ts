export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];

export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);

/** English pages sit at the root, Arabic pages under /ar. */
export const href = (locale: Locale, path: string) => (locale === "ar" ? `/ar${path}` : path);
