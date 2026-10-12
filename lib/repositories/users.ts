import { query } from "@/lib/db";
import type { Paginated } from "@/lib/pagination";
import type { UserRow } from "./types";

/** User repository — account listings and role counts for the admin area. */

const LIST_COLUMNS = `id, full_name, email, role, phone, created_at`;

export async function listUsers({
  search = "",
  page = 1,
  pageSize = 20,
}: {
  search?: string;
  page?: number;
  pageSize?: number;
} = {}): Promise<Paginated<UserRow>> {
  const term = `%${search.trim().toLowerCase()}%`;
  const hasSearch = search.trim().length > 0;
  const offset = (page - 1) * pageSize;

  const rows = await query<UserRow & { total_count: number }>(
    `SELECT ${LIST_COLUMNS},
            COUNT(*) OVER ()::int AS total_count
       FROM users
      WHERE ($1 = '' OR lower(full_name || ' ' || email) ILIKE $1)
      ORDER BY created_at DESC, id DESC
      LIMIT $2 OFFSET $3`,
    [hasSearch ? term : "", pageSize, offset]
  );

  const total = rows.length > 0 ? Number(rows[0].total_count) : 0;
  const clean = rows.map(({ total_count: _t, ...rest }) => rest) as UserRow[];
  return {
    rows: clean,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function countUsers(): Promise<number> {
  const rows = await query<{ n: number }>(
    `SELECT COUNT(*)::int AS n FROM users`
  );
  return Number(rows[0]?.n ?? 0);
}
