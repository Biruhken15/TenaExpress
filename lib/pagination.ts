/** Shared pagination / query-parameter helpers. */

export interface Paginated<T> {
  rows: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/** Clamp a query-param to a positive integer. */
export function parsePositiveInt(
  value: string | string[] | undefined,
  fallback = 1
): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const n = Number.parseInt(raw ?? "", 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

/** Read a search term, trimmed and length-capped. */
export function parseSearch(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return (raw ?? "").toString().trim().slice(0, 100);
}

/** Build the inclusive windowed page list for a pagination control. */
export function pageRange(current: number, total: number): (number | "gap")[] {
  const out: (number | "gap")[] = [];
  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || Math.abs(i - current) <= 1) out.push(i);
    else if (out[out.length - 1] !== "gap") out.push("gap");
  }
  return out;
}
