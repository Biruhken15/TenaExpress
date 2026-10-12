/**
 * Seeds (or updates) an administrator account.
 *
 * Run with:  node scripts/create-admin.mjs
 * Optional:  node scripts/create-admin.mjs admin@example.com "P@ssw0rd" "Admin Name"
 */

import { randomBytes, scryptSync } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import pg from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

/** Minimal .env.local loader (no dotenv dependency). */
function loadEnv() {
  const envPath = path.join(root, ".env.local");
  try {
    const content = readFileSync(envPath, "utf8");
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const eq = line.indexOf("=");
      if (eq === -1) continue;
      const key = line.slice(0, eq).trim();
      let value = line.slice(eq + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (!(key in process.env)) process.env[key] = value;
    }
  } catch {
    // No .env.local — fall back to the real environment.
  }
}

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password.normalize("NFKC"), salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

loadEnv();

const email = (process.argv[2] ?? "admin@tenaexpress.com").trim().toLowerCase();
const password = process.argv[3] ?? "Admin@12345";
const fullName = process.argv[4] ?? "TenaExpress Admin";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set (check .env.local).");
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

try {
  const { rows } = await pool.query(
    `INSERT INTO users (full_name, email, password_hash, role)
     VALUES ($1, $2, $3, 'admin')
     ON CONFLICT (email) DO UPDATE
       SET password_hash = EXCLUDED.password_hash,
           role = 'admin',
           full_name = EXCLUDED.full_name
     RETURNING id, email, role`,
    [fullName, email, hashPassword(password)]
  );

  console.log(`Admin ready: ${rows[0].email} (role: ${rows[0].role})`);
  console.log(`Sign in at /login with password: ${password}`);
} catch (err) {
  console.error("Failed to create admin:", err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
