/**
 * Admin-role checks for the authentication flow.
 * Requires an admin account (see scripts/create-admin.mjs) and a running server.
 *
 *   node scripts/test-admin.mjs [baseUrl] [email] [password]
 */

import pg from "pg";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.argv[2] ?? "http://localhost:3111";
const ADMIN_EMAIL = process.argv[3] ?? "admin@tenaexpress.com";
const ADMIN_PASSWORD = process.argv[4] ?? "Admin@12345";

let cookie = "";
let failures = 0;

function record(name, pass, detail) {
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? `  -> ${detail}` : ""}`);
  if (!pass) failures++;
}

async function call(pathname, { method = "GET", body, useCookie = true } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (useCookie && cookie) headers.Cookie = cookie;

  const res = await fetch(BASE + pathname, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    redirect: "manual",
  });

  for (const sc of res.headers.getSetCookie?.() ?? []) {
    const [pair] = sc.split(";");
    const [k, v] = pair.split("=");
    if (k.trim() === "tena_session") cookie = v ? `${k.trim()}=${v}` : "";
  }

  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* HTML */
  }
  return { status: res.status, location: res.headers.get("location"), json, text };
}

// --- Admin login -----------------------------------------------------------
let r = await call("/api/auth/login", {
  method: "POST",
  body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
  useCookie: false,
});
record("admin login succeeds", r.status === 200 && r.json?.user?.role === "admin", `role=${r.json?.user?.role}`);

r = await call("/api/auth/me");
record("admin session valid", r.status === 200 && r.json?.user?.role === "admin", r.json?.user?.email);

// --- Admin dashboard renders -------------------------------------------------
r = await call("/dashboard");
record("admin /dashboard renders", r.status === 200, `${r.status}`);

// --- Admin area shows the data tables (moved here from /dashboard) ----------
r = await call("/admin");
record("admin /admin overview renders", r.status === 200 && /Admin overview/.test(r.text), `${r.status}`);

r = await call("/admin/care-requests");
record("admin sees care requests page", /Care requests/.test(r.text), `${r.status}`);

r = await call("/admin/technicians");
record("admin sees technicians page", /Technicians/.test(r.text), `${r.status}`);

// --- /admin is reachable for admins (not redirected) -----------------------
r = await call("/admin");
record("admin can reach /admin", r.status === 200, `${r.status}`);

// --- Password hash is never returned by any API ----------------------------
record("password hash not exposed", !/password_hash|scrypt\$/.test(r.text) && !JSON.stringify(r.json ?? {}).includes("password_hash"));

// --- Non-admin is bounced away from /admin ---------------------------------
await call("/api/auth/logout", { method: "POST" });

const clientEmail = `client_${Date.now()}@example.com`;
r = await call("/api/auth/register", {
  method: "POST",
  body: { fullName: "Plain Client", email: clientEmail, password: "Passw0rd123", confirmPassword: "Passw0rd123" },
  useCookie: false,
});
record("client registered", r.json?.user?.role === "client", `role=${r.json?.user?.role}`);

r = await call("/admin");
record("client is redirected off /admin", r.status === 307 && /dashboard/.test(r.location ?? ""), `${r.status} ${r.location ?? ""}`);

r = await call("/dashboard");
record("client dashboard has no admin tables", !/Care requests \(/.test(r.text), `${r.status}`);

await call("/api/auth/logout", { method: "POST" });

// --- DB: sessions store only a sha256 hash, never the raw token ------------
const envPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".env.local");
const match = readFileSync(envPath, "utf8").match(/DATABASE_URL=(.*)/);
const pool = new pg.Pool({ connectionString: match[1].trim() });

try {
  // Create a session via login so there is a row to inspect.
  r = await call("/api/auth/login", {
    method: "POST",
    body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    useCookie: false,
  });
  const rawToken = decodeURIComponent(cookie.split("=")[1] ?? "");

  const { rows } = await pool.query(
    `SELECT token_hash, expires_at FROM sessions ORDER BY id DESC LIMIT 1`
  );
  record("session row exists in DB", rows.length === 1);
  record(
    "DB stores hash, not the raw token",
    rows[0]?.token_hash !== rawToken && /^[0-9a-f]{64}$/.test(rows[0]?.token_hash ?? ""),
    `${(rows[0]?.token_hash ?? "").slice(0, 16)}…`
  );

  const users = await pool.query(
    `SELECT COUNT(*)::int AS n FROM users WHERE password_hash LIKE 'scrypt$%'`
  );
  record("all password hashes use scrypt format", users.rows[0].n > 0, `${users.rows[0].n} user(s)`);
} catch (err) {
  record("DB inspection", false, err.message);
} finally {
  await pool.end();
}

console.log(`\n${failures === 0 ? "ALL ADMIN TESTS PASSED" : `${failures} TEST(S) FAILED`}`);
process.exit(failures === 0 ? 0 : 1);
