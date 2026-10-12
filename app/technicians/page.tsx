import Link from "next/link";
import { technicians } from "@/lib/repositories";
import { parsePositiveInt, parseSearch } from "@/lib/pagination";
import SearchBox from "@/components/ui/SearchBox";
import Pagination from "@/components/ui/Pagination";
import { Alert } from "@/components/AuthShell";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;

/** Public directory of approved technicians, with search and totals. */
export default async function TechniciansPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const search = parseSearch(sp.search);
  const page = parsePositiveInt(sp.page, 1);

  const { rows, total, totalPages } = await technicians.listApprovedTechnicians(
    { search, page, pageSize: PAGE_SIZE }
  );

  return (
    <main className="min-h-screen flex flex-col bg-slate-50">
      <header className="w-full border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-brand-600">
            TenaExpress
          </Link>
          <Link href="/" className="text-sm text-slate-500 hover:text-brand-600">
            ← Back to home
          </Link>
        </div>
      </header>

      <section className="flex-1 px-6 py-10">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Trusted Technicians
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                <span className="font-semibold text-slate-900">{total}</span>{" "}
                verified professional{total === 1 ? "" : "s"} ready to help.
              </p>
            </div>
            <div className="w-full sm:max-w-xs">
              <SearchBox
                placeholder="Search by name, skill or location…"
                basePath="/technicians"
              />
            </div>
          </div>

          {rows.length === 0 ? (
            <Alert tone="info">
              {search
                ? `No technicians match “${search}”.`
                : "No technicians are listed yet."}
            </Alert>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rows.map((t) => (
                <li
                  key={t.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-400 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-lg font-bold text-brand-600">
                      {t.full_name.charAt(0).toUpperCase()}
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">
                      ✓ Verified
                    </span>
                  </div>
                  <h2 className="mt-3 text-lg font-semibold text-slate-900">
                    {t.full_name}
                  </h2>
                  <p className="text-sm font-medium text-trust-700">{t.skill}</p>
                  <dl className="mt-3 space-y-1 text-sm text-slate-600">
                    {t.location && (
                      <div className="flex gap-2">
                        <dt className="text-slate-400">📍</dt>
                        <dd>{t.location}</dd>
                      </div>
                    )}
                    {t.experience_years != null && (
                      <div className="flex gap-2">
                        <dt className="text-slate-400">🧰</dt>
                        <dd>
                          {t.experience_years} year
                          {t.experience_years === 1 ? "" : "s"} experience
                        </dd>
                      </div>
                    )}
                    {t.phone && (
                      <div className="flex gap-2">
                        <dt className="text-slate-400">📞</dt>
                        <dd>{t.phone}</dd>
                      </div>
                    )}
                  </dl>
                  {t.details && (
                    <p className="mt-3 line-clamp-3 text-sm text-slate-500">
                      {t.details}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}

          <Pagination
            page={page}
            totalPages={totalPages}
            total={total}
            basePath="/technicians"
            search={search}
          />
        </div>
      </section>
    </main>
  );
}
