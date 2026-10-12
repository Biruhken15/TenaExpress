import { cookies } from "next/headers";
import { DEFAULT_LANG, LANG_COOKIE, isLang, type Lang } from "./config";
import { translate, type MessageKey } from "./dictionaries";

export type { Lang, MessageKey };
export { translate };

/**
 * Read the visitor's language from the `tena_lang` cookie (written by
 * <LanguageToggle />), defaulting to English. Server-side only.
 */
export async function getLang(): Promise<Lang> {
  const store = await cookies();
  const value = store.get(LANG_COOKIE)?.value;
  return isLang(value) ? value : DEFAULT_LANG;
}

/** Translate a mandatory message key for server components. */
export function t(
  lang: Lang,
  key: MessageKey,
  vars?: Record<string, string | number>,
): string {
  return translate(lang, key, vars);
}
