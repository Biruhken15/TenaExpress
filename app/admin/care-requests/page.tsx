import { careRequests } from "@/lib/repositories";
import { parsePositiveInt, parseSearch } from "@/lib/pagination";
import SearchBox from "@/components/ui/SearchBox";
import Pagination from "@/components/ui/Pagination";
import { Alert } from "@/components/AuthShell";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 15;

/** Admin list of all care requests, with search and pagination. */
export default async function AdminCareRequestsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const search = parseSearch(sp.search);
  const page = parsePositiveInt(sp.page, 1);

  const { rows, total, totalPages } = await careRequests.listCareRequests({
    search,
    page,
    pageSize: PAGE_SIZE,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Care requests</h1>
        <p className="mt-1 text-sm text-slate-600">
          Every care request submitted through the site.
        </p>
      </div>

      <div className="w-full sm:max-w-xs">
        <SearchBox placeholder="Search name, email, care type, location…" />
      </div>

      {rows.length === 0 ? (
        <Alert tone="info">No care requests match your search.</Alert>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Care type</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Received</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {r.full_name}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{r.care_type}</td>
                  <td className="px-4 py-3 text-slate-600">
                    <div>{r.email}</div>
                    {r.phone && <div className="text-xs">{r.phone}</div>}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{r.location ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-500">
                    {new Date(r.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        total={total}
        basePath="/admin/care-requests"
        search={search}
      />
    </div>
  );
}
