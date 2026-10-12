"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { LANG_COOKIE, type Lang } from "@/lib/i18n/config";
import {
  translate,
  type MessageKey,
} from "@/lib/i18n/dictionaries";

type LangContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
};

const LangContext = createContext<LangContextValue>({
  lang: "en",
  setLang: () => {},
});

/**
 * Provides the active UI language to client components. The initial value
 * comes from the server (read from the `tena_lang` cookie) so server-rendered
 * markup and client markup agree on first paint.
 */
export function LangProvider({
  initialLang,
  children,
}: {
  initialLang: Lang;
  children: React.ReactNode;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    // Persist for 1 year so server components pick it up on the next request.
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
  }, []);

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLangContext(): LangContextValue {
  return useContext(LangContext);
}

/** Active language for client components. */
export function useLang(): Lang {
  return useContext(LangContext).lang;
}

/**
 * Translate a *mandatory* message key inside client components. Keys without
 * an Amharic translation fall back to English automatically.
 */
export function useT() {
  const lang = useLang();
  return useCallback(
    (key: MessageKey, vars?: Record<string, string | number>) =>
      translate(lang, key, vars),
    [lang],
  );
}
