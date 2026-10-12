import Link from "next/link";
import {
  careRequests,
  technicians,
  users,
} from "@/lib/repositories";

export const dynamic = "force-dynamic";

/** Admin overview: aggregate stats across technicians, requests and users. */
export default async function AdminOverviewPage() {
  // Independent aggregate queries run in parallel for speed.
  const [techCounts, careCount, userCount] = await Promise.all([
    technicians.getTechnicianCounts(),
    careRequests.countCareRequests(),
    users.countUsers(),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin overview</h1>
        <p className="mt-1 text-sm text-slate-600">
          Platform activity at a glance.
        </p>
      </div>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Technicians
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatLink href="/admin/technicians?status=pending" label="Pending approval" value={techCounts.pending} tone="gold" />
          <StatLink href="/admin/technicians?status=approved" label="Approved" value={techCounts.approved} tone="brand" />
          <StatLink href="/admin/technicians?status=rejected" label="Rejected" value={techCounts.rejected} tone="rose" />
          <StatLink href="/admin/technicians" label="Total" value={techCounts.total} tone="slate" />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Other
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatLink href="/admin/care-requests" label="Care requests" value={careCount} tone="trust" />
          <StatLink href="/admin/users" label="User accounts" value={userCount} tone="trust" />
        </div>
      </section>

      {techCounts.pending > 0 && (
        <div className="rounded-2xl border border-gold-200 bg-gold-50 p-5">
          <p className="text-sm text-gold-800">
            <span className="font-semibold">{techCounts.pending}</span>{" "}
            technician{techCounts.pending === 1 ? "" : "s"} awaiting approval.{" "}
            <Link
              href="/admin/technicians?status=pending"
              className="font-medium underline"
            >
              Review now →
            </Link>
          </p>
        </div>
      )}
    </div>
  );
}

function StatLink({
  href,
  label,
  value,
  tone,
}: {
  href: string;
  label: string;
  value: number;
  tone: "brand" | "gold" | "trust" | "rose" | "slate";
}) {
  const tones: Record<string, string> = {
    brand: "text-brand-600",
    gold: "text-gold-600",
    trust: "text-trust-700",
    rose: "text-rose-600",
    slate: "text-slate-700",
  };
  return (
    <Link
      href={href}
      className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-400 hover:shadow-md"
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className={`mt-2 text-3xl font-bold ${tones[tone]}`}>{value}</p>
    </Link>
  );
}
