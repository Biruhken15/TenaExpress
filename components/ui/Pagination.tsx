import Link from "next/link";
import { pageRange } from "@/lib/pagination";

/**
 * Windowed pagination control. Preserves the current search/filter query so
 * paging never loses state. Links use `scroll={false}` for a smooth feel.
 */
export default function Pagination({
  page,
  totalPages,
  total,
  basePath = "",
  search,
  status,
}: {
  page: number;
  totalPages: number;
  total: number;
  basePath?: string;
  search?: string;
  status?: string;
}) {
  function href(target: number): string {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status && status !== "all") params.set("status", status);
    if (target > 1) params.set("page", String(target));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  }

  if (totalPages <= 1) {
    return (
      <p className="text-sm text-slate-500">
        {total} {total === 1 ? "result" : "results"}
      </p>
    );
  }

  const pages = pageRange(page, totalPages);

  return (
    <nav
      className="flex flex-wrap items-center justify-between gap-3"
      aria-label="Pagination"
    >
      <p className="text-sm text-slate-500">
        Page {page} of {totalPages} · {total}{" "}
        {total === 1 ? "result" : "results"}
      </p>
      <ul className="flex items-center gap-1">
        {page > 1 && (
          <li>
            <Link
              href={href(page - 1)}
              scroll={false}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              ← Prev
            </Link>
          </li>
        )}
        {pages.map((p, i) =>
          p === "gap" ? (
            <li key={`gap-${i}`} className="px-1 text-slate-400">
              …
            </li>
          ) : (
            <li key={p}>
              <Link
                href={href(p)}
                scroll={false}
                aria-current={p === page ? "page" : undefined}
                className={
                  p === page
                    ? "rounded-lg bg-trust-700 px-3 py-1.5 text-sm font-medium text-white"
                    : "rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                }
              >
                {p}
              </Link>
            </li>
          )
        )}
        {page < totalPages && (
          <li>
            <Link
              href={href(page + 1)}
              scroll={false}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Next →
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}
