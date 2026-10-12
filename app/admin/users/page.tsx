import { users } from "@/lib/repositories";
import { parsePositiveInt, parseSearch } from "@/lib/pagination";
import SearchBox from "@/components/ui/SearchBox";
import Pagination from "@/components/ui/Pagination";
import { Alert } from "@/components/AuthShell";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 15;

const roleBadge: Record<string, string> = {
  admin: "bg-trust-700 text-white",
  technician: "bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-200",
  client: "bg-slate-100 text-slate-600",
};

/** Admin list of all user accounts, with search and pagination. */
export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const search = parseSearch(sp.search);
  const page = parsePositiveInt(sp.page, 1);

  const { rows, total, totalPages } = await users.listUsers({
    search,
    page,
    pageSize: PAGE_SIZE,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Users</h1>
        <p className="mt-1 text-sm text-slate-600">
          All registered accounts and their roles.
        </p>
      </div>

      <div className="w-full sm:max-w-xs">
        <SearchBox placeholder="Search name or email…" />
      </div>

      {rows.length === 0 ? (
        <Alert tone="info">No users match your search.</Alert>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {u.full_name}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{u.email}</td>
                  <td className="px-4 py-3 text-slate-600">{u.phone ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${roleBadge[u.role] ?? roleBadge.client}`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {new Date(u.created_at).toLocaleDateString()}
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
        basePath="/admin/users"
        search={search}
      />
    </div>
  );
}
