import { query } from "@/lib/db";
import type { Paginated } from "@/lib/pagination";
import type { CareRequestRow, TechnicianRow } from "./types";

/**
 * Care-request repository.
 *
 * `COUNT(*) OVER ()` returns the full matching total alongside the current
 * page's rows in a single round-trip, so totals are exact without a second query.
 */

const LIST_COLUMNS = `id, user_id, full_name, email, phone, care_type, plan_id, location, details, created_at`;

export async function listCareRequests({
  search = "",
  page = 1,
  pageSize = 20,
}: {
  search?: string;
  page?: number;
  pageSize?: number;
} = {}): Promise<Paginated<CareRequestRow>> {
  const term = `%${search.trim().toLowerCase()}%`;
  const hasSearch = search.trim().length > 0;
  const offset = (page - 1) * pageSize;

  const rows = await query<CareRequestRow & { total_count: number }>(
    `SELECT ${LIST_COLUMNS},
            COUNT(*) OVER ()::int AS total_count
       FROM care_requests
      WHERE ($1 = '' OR search_text ILIKE $1)
      ORDER BY created_at DESC, id DESC
      LIMIT $2 OFFSET $3`,
    [hasSearch ? term : "", pageSize, offset]
  );

  const total = rows.length > 0 ? Number(rows[0].total_count) : 0;
  const clean = rows.map(({ total_count: _t, ...rest }) => rest) as CareRequestRow[];
  return {
    rows: clean,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function countCareRequests(): Promise<number> {
  const rows = await query<{ n: number }>(
    `SELECT COUNT(*)::int AS n FROM care_requests`
  );
  return Number(rows[0]?.n ?? 0);
}
