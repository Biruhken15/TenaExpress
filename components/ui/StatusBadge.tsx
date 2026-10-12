import type { TechnicianStatus } from "@/lib/repositories/types";

const styles: Record<TechnicianStatus, string> = {
  pending: "bg-gold-50 text-gold-700 ring-gold-200",
  approved: "bg-brand-50 text-brand-700 ring-brand-200",
  rejected: "bg-rose-50 text-rose-700 ring-rose-200",
};

const labels: Record<TechnicianStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

export default function StatusBadge({ status }: { status: TechnicianStatus }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}
