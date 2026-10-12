import { technicians } from "@/lib/repositories";
import type { TechnicianStatus } from "@/lib/repositories/types";
import { parsePositiveInt, parseSearch } from "@/lib/pagination";
import SearchBox from "@/components/ui/SearchBox";
import StatusTabs from "@/components/ui/StatusTabs";
import StatusBadge from "@/components/ui/StatusBadge";
import Pagination from "@/components/ui/Pagination";
import TechnicianActions from "@/components/TechnicianActions";
import { Alert } from "@/components/AuthShell";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 10;

function normalizeStatus(value: string | undefined): TechnicianStatus | "all" {
  return value === "pending" ||
    value === "approved" ||
    value === "rejected" ||
    value === "all"
    ? value
    : "all";
}

/** Admin technician management: review, approve or reject registrations. */
export default async function AdminTechniciansPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const search = parseSearch(sp.search);
  const status = normalizeStatus(
    Array.isArray(sp.status) ? sp.status[0] : sp.status
  );
  const page = parsePositiveInt(sp.page, 1);

  const { rows, total, totalPages } = await technicians.listTechnicians({
    search,
    status,
    page,
    pageSize: PAGE_SIZE,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Technicians</h1>
        <p className="mt-1 text-sm text-slate-600">
          Review registrations and approve or reject them. Only approved
          technicians appear in the public directory.
        </p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:max-w-xs">
          <SearchBox placeholder="Search name, skill, location, email…" />
        </div>
        <StatusTabs basePath="/admin/technicians" />
      </div>

      {rows.length === 0 ? (
        <Alert tone="info">
          No technicians match your filters.
        </Alert>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Skill</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Experience</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Submitted</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{t.full_name}</div>
                    <div className="text-xs text-slate-500">{t.email}</div>
                    {t.phone && (
                      <div className="text-xs text-slate-500">{t.phone}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{t.skill}</td>
                  <td className="px-4 py-3 text-slate-600">{t.location ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {t.experience_years != null
                      ? `${t.experience_years} yr${t.experience_years === 1 ? "" : "s"}`
                      : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={t.status} />
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {new Date(t.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end">
                      <TechnicianActions id={t.id} status={t.status} />
                    </div>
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
        basePath="/admin/technicians"
        search={search}
        status={status}
      />
    </div>
  );
}
