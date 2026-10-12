"use client";

import { useState, useTransition } from "react";
import {
  approveTechnician,
  rejectTechnician,
} from "@/lib/actions/technicians";

/** Approve / Reject controls for a single technician row (admin only). */
export default function TechnicianActions({
  id,
  status,
}: {
  id: number;
  status: "pending" | "approved" | "rejected";
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run(action: typeof approveTechnician) {
    setError(null);
    startTransition(async () => {
      const result = await action(id);
      if (!result.ok) setError(result.error);
    });
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => run(approveTechnician)}
        disabled={pending || status === "approved"}
        title={status === "approved" ? "Already approved" : "Approve technician"}
        className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        {pending ? "…" : status === "approved" ? "Approved" : "Approve"}
      </button>
      <button
        type="button"
        onClick={() => run(rejectTechnician)}
        disabled={pending || status === "rejected"}
        title={status === "rejected" ? "Already rejected" : "Reject technician"}
        className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        {status === "rejected" ? "Rejected" : "Reject"}
      </button>
      {error && <span className="text-xs text-rose-600">{error}</span>}
    </div>
  );
}
