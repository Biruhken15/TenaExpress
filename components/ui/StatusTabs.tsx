"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

const tabs: { key: string; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
];

/** Status filter tabs that keep the current search term in the URL. */
export default function StatusTabs({ basePath }: { basePath: string }) {
  const params = useSearchParams();
  const current = params.get("status") ?? "all";
  const search = params.get("search");

  function href(key: string): string {
    const p = new URLSearchParams();
    if (search) p.set("search", search);
    if (key !== "all") p.set("status", key);
    const qs = p.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  }

  return (
    <div className="flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-white p-1">
      {tabs.map((t) => {
        const active = current === t.key;
        return (
          <Link
            key={t.key}
            href={href(t.key)}
            scroll={false}
            aria-current={active ? "page" : undefined}
            className={
              active
                ? "rounded-md bg-trust-700 px-3 py-1.5 text-sm font-medium text-white"
                : "rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
            }
          >
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}
