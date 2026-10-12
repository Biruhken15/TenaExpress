"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * Debounced search box that writes the term into the URL (`?search=…`) and
 * resets to page 1. Server components read `searchParams`, so this needs no
 * client-side data fetching.
 */
export default function SearchBox({
  placeholder = "Search…",
  paramName = "search",
  basePath,
}: {
  placeholder?: string;
  paramName?: string;
  basePath?: string;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const initial = params.get(paramName) ?? "";
  const [value, setValue] = useState(initial);

  // Debounce: wait 300ms after the last keystroke before pushing to the URL.
  useEffect(() => {
    if (value === initial) return;
    const handle = setTimeout(() => {
      const next = new URLSearchParams(params.toString());
      if (value.trim()) next.set(paramName, value.trim());
      else next.delete(paramName);
      next.delete("page");
      const qs = next.toString();
      router.replace(basePath ? `${basePath}?${qs}` : `?${qs}`, {
        scroll: false,
      });
    }, 300);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  // Keep in sync if the URL changes elsewhere (e.g. back button / status tab).
  useEffect(() => {
    setValue(params.get(paramName) ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
        🔍
      </span>
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 shadow-sm focus:border-trust-500 focus:outline-none focus:ring-1 focus:ring-trust-500"
      />
    </div>
  );
}
