import { query } from "@/lib/db";
import type { SubscriptionPlanRow } from "./types";

/**
 * Subscription-plan (pricing model) repository.
 *
 * Only durations/prices live in the database. The feature lists shown on the
 * pricing page are frontend-only (components/PricingPlans.tsx).
 */

const LIST_COLUMNS = `id, code, name, duration_days, price, currency, sort_order, is_active, created_at, updated_at`;

/** Active plans for the public pricing page and the request form, in display order. */
export async function listActivePlans(): Promise<SubscriptionPlanRow[]> {
  return query<SubscriptionPlanRow>(
    `SELECT ${LIST_COLUMNS}
       FROM subscription_plans
      WHERE is_active = TRUE
      ORDER BY sort_order ASC, duration_days ASC`,
  );
}

/** Look up a single plan by its stable code. Returns null when unknown/inactive. */
export async function getActivePlanByCode(
  code: string,
): Promise<SubscriptionPlanRow | null> {
  const rows = await query<SubscriptionPlanRow>(
    `SELECT ${LIST_COLUMNS}
       FROM subscription_plans
      WHERE code = $1 AND is_active = TRUE`,
    [code],
  );
  return rows[0] ?? null;
}

/** Look up a single plan by id. Returns null when unknown/inactive. */
export async function getActivePlanById(
  id: number,
): Promise<SubscriptionPlanRow | null> {
  const rows = await query<SubscriptionPlanRow>(
    `SELECT ${LIST_COLUMNS}
       FROM subscription_plans
      WHERE id = $1 AND is_active = TRUE`,
    [id],
  );
  return rows[0] ?? null;
}