/**
 * Supported UI locales for TenaExpress.
 *
 * Per product requirement, only *mandatory* messages are translated into the
 * local language (Amharic); everything else renders in English via fallback.
 */
export const locales = ["en", "am"] as const;

export type Lang = (typeof locales)[number];

export const DEFAULT_LANG: Lang = "en";

/** Cookie that persists the visitor's language choice across requests. */
export const LANG_COOKIE = "tena_lang";

export function isLang(value: unknown): value is Lang {
  return (
    typeof value === "string" && (locales as readonly string[]).includes(value)
  );
}
