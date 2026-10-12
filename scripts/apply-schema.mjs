/**
 * Applies db/schema.sql to the database in .env.local.
 *
 * The schema is fully idempotent (CREATE TABLE IF NOT EXISTS, ON CONFLICT,
 * ADD COLUMN IF NOT EXISTS), so it is safe to run repeatedly. Also verifies
 * the hardcoded subscription plans were seeded.
 *
 *   node scripts/apply-schema.mjs
 */

import pg from "pg";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const envPath = path.join(root, ".env.local");
const conn = readFileSync(envPath, "utf8").match(/DATABASE_URL=(.*)/)[1].trim();
const schema = readFileSync(path.join(root, "db", "schema.sql"), "utf8");

const pool = new pg.Pool({ connectionString: conn });

try {
  await pool.query(schema);
  console.log("Schema applied successfully.");

  const plans = await pool.query(
    `SELECT code, name, duration_days, price, currency, is_active
       FROM subscription_plans ORDER BY sort_order`
  );
  console.log(`Seeded subscription plans (${plans.rowCount}):`);
  for (const p of plans.rows) {
    console.log(
      `  - ${p.code.padEnd(8)} ${p.name.padEnd(18)} ${String(p.duration_days).padStart(2)} day(s)  ${p.price} ${p.currency}  active=${p.is_active}`
    );
  }
} catch (err) {
  console.error("Failed to apply schema:", err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}