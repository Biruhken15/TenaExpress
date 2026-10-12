"use client";

import { useRouter } from "next/navigation";
import { useLangContext } from "./LangProvider";
import type { Lang } from "@/lib/i18n/config";

/**
 * English ⇄ Amharic switcher shown in page headers. Persists the choice in
 * the `tena_lang` cookie and refreshes the route so server components
 * re-render mandatory messages in the new language.
 */
export default function LanguageToggle({
  className,
}: {
  className?: string;
}) {
  const router = useRouter();
  const { lang, setLang } = useLangContext();

  const next: Lang = lang === "en" ? "am" : "en";
  const label = lang === "en" ? "አማርኛ" : "English";

  function handleToggle() {
    setLang(next);
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={
        lang === "en" ? "Switch to Amharic" : "Switch to English"
      }
      className={
        className ??
        "rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
      }
    >
      <span aria-hidden="true">🌐 </span>
      {label}
    </button>
  );
}
