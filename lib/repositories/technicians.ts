import { query } from "@/lib/db";
import type { Paginated } from "@/lib/pagination";
import type { TechnicianRow, TechnicianStatus } from "./types";

/**
 * Technician repository — the single source of truth for technician data.
 *
 * Listings use `COUNT(*) OVER ()` so the exact total and the current page come
 * back in one round-trip, and search runs against the indexed `search_text`
 * generated column for GIN-accelerated `ILIKE`.
 */

const LIST_COLUMNS = `id, user_id, full_name, email, phone, skill, experience_years,
                             location, details, status, approved_at, created_at`;

export interface ListTechniciansOptions {
  search?: string;
  status?: TechnicianStatus | "all";
  page?: number;
  pageSize?: number;
}

export async function listTechnicians({
  search = "",
  status = "all",
  page = 1,
  pageSize = 20,
}: ListTechniciansOptions = {}): Promise<Paginated<TechnicianRow>> {
  const term = `%${search.trim().toLowerCase()}%`;
  const hasSearch = search.trim().length > 0;
  const offset = (page - 1) * pageSize;

  const rows = await query<TechnicianRow & { total_count: number }>(
    `SELECT ${LIST_COLUMNS},
            COUNT(*) OVER ()::int AS total_count
       FROM technicians
      WHERE ($3 = 'all' OR status = $3)
        AND ($1 = '' OR search_text ILIKE $1)
      ORDER BY created_at DESC, id DESC
      LIMIT $2 OFFSET $4`,
    [hasSearch ? term : "", pageSize, status, offset]
  );

  const total = rows.length > 0 ? Number(rows[0].total_count) : 0;
  const clean = rows.map(({ total_count: _t, ...rest }) => rest) as TechnicianRow[];
  return {
    rows: clean,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

/** Public directory: only approved technicians. */
export function listApprovedTechnicians(
  options: Omit<ListTechniciansOptions, "status"> = {}
): Promise<Paginated<TechnicianRow>> {
  return listTechnicians({ ...options, status: "approved" });
}

export async function getTechnicianById(
  id: number
): Promise<TechnicianRow | null> {
  const rows = await query<TechnicianRow>(
    `SELECT ${LIST_COLUMNS} FROM technicians WHERE id = $1`,
    [id]
  );
  return rows[0] ?? null;
}

/** A user's own technician application, if they have submitted one. */
export async function getTechnicianByUserId(
  userId: number
): Promise<TechnicianRow | null> {
  const rows = await query<TechnicianRow>(
    `SELECT ${LIST_COLUMNS} FROM technicians WHERE user_id = $1
      ORDER BY created_at DESC LIMIT 1`,
    [userId]
  );
  return rows[0] ?? null;
}

export async function setTechnicianStatus(
  id: number,
  status: Exclude<TechnicianStatus, "pending">,
  adminId: number
): Promise<TechnicianRow | null> {
  const rows = await query<TechnicianRow>(
    `UPDATE technicians
        SET status = $1,
            approved_at = NOW(),
            approved_by = $2
      WHERE id = $3
      RETURNING ${LIST_COLUMNS}`,
    [status, adminId, id]
  );
  return rows[0] ?? null;
}

/** Aggregate counts in a single scan for the admin dashboard stat cards. */
export async function getTechnicianCounts(): Promise<{
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}> {
  const rows = await query<{
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  }>(
    `SELECT
       COUNT(*)::int AS total,
       COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
       COUNT(*) FILTER (WHERE status = 'approved')::int AS approved,
       COUNT(*) FILTER (WHERE status = 'rejected')::int AS rejected
     FROM technicians`
  );
  return (
    rows[0] ?? { total: 0, pending: 0, approved: 0, rejected: 0 }
  );
}
