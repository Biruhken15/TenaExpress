/**
 * Verifies the live database connection and the register/login endpoints
 * end-to-end, including that rows really persist in PostgreSQL.
 *
 *   node scripts/verify-db.mjs [baseUrl]
 */

import pg from "pg";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.argv[2] ?? "http://localhost:3113";

let failures = 0;
function record(name, pass, detail) {
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? `  -> ${detail}` : ""}`);
  if (!pass) failures++;
}

// ---- 1. Raw database connection ------------------------------------------
const envPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".env.local");
const conn = readFileSync(envPath, "utf8").match(/DATABASE_URL=(.*)/)[1].trim();
const pool = new pg.Pool({ connectionString: conn });

try {
  const t = await pool.query(`SELECT current_database() AS db, version() AS ver, NOW() AS now`);
  record("DB connects", true, `${t.rows[0].db}`);
  console.log(`      server: ${t.rows[0].ver.split(",")[0]}`);

  const tables = await pool.query(
    `SELECT table_name FROM information_schema.tables
      WHERE table_schema='public' ORDER BY table_name`
  );
  const names = tables.rows.map((r) => r.table_name);
  record("auth tables exist", ["users", "sessions"].every((n) => names.includes(n)), names.join(", "));

  const counts = {};
  for (const tbl of ["users", "sessions", "care_requests", "technicians"]) {
    const c = await pool.query(`SELECT COUNT(*)::int AS n FROM ${tbl}`);
    counts[tbl] = c.rows[0].n;
  }
  console.log(`      row counts: ${JSON.stringify(counts)}`);
} catch (err) {
  record("DB connects", false, err.message);
  await pool.end();
  process.exit(1);
}

// ---- 2. Register endpoint accepts a new user ------------------------------
const email = `verify_${Date.now()}@example.com`;
const password = "Passw0rd123";

let res = await fetch(`${BASE}/api/auth/register`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    fullName: "Verify User",
    email,
    phone: "0911223344",
    password,
    confirmPassword: password,
  }),
  redirect: "manual",
});
const regBody = await res.json().catch(() => null);
record("register endpoint accepts (HTTP 200)", res.status === 200 && regBody?.ok === true, `status=${res.status} role=${regBody?.user?.role}`);
record("register returns a session cookie", res.headers.getSetCookie?.().some((c) => c.startsWith("tena_session=")));

// Confirm the row persisted, with a hashed (never plaintext) password
const inserted = await pool.query(
  `SELECT id, email, role, password_hash FROM users WHERE email=$1`,
  [email]
);
record("register persisted a users row", inserted.rowCount === 1, `id=${inserted.rows[0]?.id} role=${inserted.rows[0]?.role}`);
record("password stored hashed, not plaintext", inserted.rows[0]?.password_hash?.startsWith("scrypt$") && !inserted.rows[0].password_hash.includes(password));

// ---- 3. Login endpoint accepts correct credentials ------------------------
res = await fetch(`${BASE}/api/auth/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password }),
  redirect: "manual",
});
const loginBody = await res.json().catch(() => null);
record("login endpoint accepts (HTTP 200)", res.status === 200 && loginBody?.ok === true, `status=${res.status} email=${loginBody?.user?.email}`);
record("login returns a session cookie", res.headers.getSetCookie?.().some((c) => c.startsWith("tena_session=")));

// Confirm a session row was written for that user
const sess = await pool.query(
  `SELECT COUNT(*)::int AS n FROM sessions s JOIN users u ON u.id=s.user_id WHERE u.email=$1 AND s.expires_at > NOW()`,
  [email]
);
record("login created a live session row", sess.rows[0].n >= 1, `${sess.rows[0].n} session(s)`);

// ---- 4. Login rejects a wrong password ------------------------------------
res = await fetch(`${BASE}/api/auth/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password: "DefinitelyWrong1" }),
  redirect: "manual",
});
record("login rejects wrong password (HTTP 401)", res.status === 401, `status=${res.status}`);

// ---- Cleanup the verification user ---------------------------------------
await pool.query(`DELETE FROM users WHERE email=$1`, [email]);
await pool.end();

console.log(`\n${failures === 0 ? "ALL CHECKS PASSED" : `${failures} CHECK(S) FAILED`}`);
process.exit(failures === 0 ? 0 : 1);
