"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { setTechnicianStatus } from "@/lib/repositories/technicians";

export type ActionResult = { ok: true } | { ok: false; error: string };

/** Approve a technician. Admin-only; refreshes the affected views. */
export async function approveTechnician(id: number): Promise<ActionResult> {
  try {
    const admin = await requireAdmin("/admin/technicians");
    const updated = await setTechnicianStatus(id, "approved", admin.id);
    if (!updated) return { ok: false, error: "Technician not found." };

    revalidatePath("/admin/technicians");
    revalidatePath("/admin");
    revalidatePath("/technicians");
    return { ok: true };
  } catch (err) {
    console.error("approveTechnician failed:", err);
    return { ok: false, error: "Could not approve this technician." };
  }
}

/** Reject a technician. Admin-only; refreshes the affected views. */
export async function rejectTechnician(id: number): Promise<ActionResult> {
  try {
    const admin = await requireAdmin("/admin/technicians");
    const updated = await setTechnicianStatus(id, "rejected", admin.id);
    if (!updated) return { ok: false, error: "Technician not found." };

    revalidatePath("/admin/technicians");
    revalidatePath("/admin");
    revalidatePath("/technicians");
    return { ok: true };
  } catch (err) {
    console.error("rejectTechnician failed:", err);
    return { ok: false, error: "Could not reject this technician." };
  }
}
