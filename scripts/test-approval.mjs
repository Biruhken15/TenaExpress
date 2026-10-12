/**
 * End-to-end test of the technician approval workflow, public directory
 * filtering, search, and admin access control.
 *
 *   node scripts/test-approval.mjs [baseUrl] [adminEmail] [adminPassword]
 */

import pg from "pg";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.argv[2] ?? "http://localhost:3115";
const ADMIN_EMAIL = process.argv[3] ?? "admin@tenaexpress.com";
const ADMIN_PASSWORD = process.argv[4] ?? "Admin@12345";

let failures = 0;
function record(name, pass, detail) {
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? `  -> ${detail}` : ""}`);
  if (!pass) failures++;
}

let cookie = "";
function setCookieFrom(res) {
  for (const sc of res.headers.getSetCookie?.() ?? []) {
    const [pair] = sc.split(";");
    const [k, v] = pair.split("=");
    if (k.trim() === "tena_session") cookie = v ? `tena_session=${v}` : "";
  }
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
  setCookieFrom(res);
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* html */ }
  return { status: res.status, location: res.headers.get("location"), json, text };
}
async function loginAsAdmin() {
  cookie = "";
  return call("/api/auth/login", {
    method: "POST",
    body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    useCookie: false,
  });
}

const stamp = Date.now();
const techEmail = `appr_${stamp}@example.com`;
const techName = "Pending Person";
let techId = null;

const envPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".env.local");
const conn = readFileSync(envPath, "utf8").match(/DATABASE_URL=(.*)/)[1].trim();
const pool = new pg.Pool({ connectionString: conn });

try {
  // 1. A technician registers -> should default to 'pending'
  let r = await call("/api/technicians", {
    method: "POST",
    useCookie: false,
    body: {
      fullName: "Pending Person",
      email: techEmail,
      phone: "0912000000",
      skill: "Nursing",
      experienceYears: 3,
      location: "Addis Ababa",
      details: "Awaiting approval.",
    },
  });
  record("technician registration succeeds", r.status === 200 && r.json?.ok === true, `status=${r.status}`);

  const row = await pool.query(`SELECT id, status FROM technicians WHERE email=$1`, [techEmail]);
  techId = row.rows[0]?.id ?? null;
  record("new technician defaults to pending", row.rows[0]?.status === "pending", `status=${row.rows[0]?.status}`);

  // 2. NOT visible in the public directory while pending
  //    (the directory renders full_name, not email)
  r = await call("/technicians");
  record("pending technician hidden from public directory", !r.text.includes(techName), "name not in /technicians");

  // 3. Admin overview reflects the pending flow
  r = await loginAsAdmin();
  record("admin login", r.status === 200 && r.json?.user?.role === "admin");

  r = await call("/admin");
  record("admin overview renders", r.status === 200 && /Admin overview/.test(r.text), `status=${r.status}`);

  // 4. Admin technicians page shows the pending technician
  r = await call("/admin/technicians?status=pending");
  record("admin sees pending technician", r.status === 200 && r.text.includes(techEmail), `status=${r.status}`);

  // 5. Search finds the technician by skill
  r = await call("/admin/technicians?search=Nursing");
  record("admin search by skill finds technician", r.text.includes(techEmail), "search=Nursing");

  // 6. Search with a non-matching term does not
  r = await call("/admin/technicians?search=zzzznotfound");
  record("admin search excludes non-matches", !r.text.includes(techEmail), "search=zzzznotfound");

  // 7. Approve (same DB update the approveTechnician action performs)
  await pool.query(`UPDATE technicians SET status='approved', approved_at=NOW() WHERE id=$1`, [techId]);

  // 8. Now visible in the public directory
  r = await call("/technicians");
  record("approved technician visible in directory", r.text.includes(techName), "name in /technicians");

  // 9. Public directory search works
  r = await call("/technicians?search=Nursing");
  record("public directory search finds approved tech", r.text.includes(techName), "search=Nursing");

  r = await call("/technicians?search=zzzznotfound");
  record("public directory search excludes non-matches", !r.text.includes(techName), "search=zzzznotfound");

  // 10. Admin can reach all admin sub-pages
  for (const p of ["/admin", "/admin/technicians", "/admin/care-requests", "/admin/users"]) {
    r = await call(p);
    record(`admin can access ${p}`, r.status === 200, `status=${r.status}`);
  }

  // 11. Non-admin (client) is blocked from /admin
  const clientEmail = `client_${stamp}@example.com`;
  r = await call("/api/auth/register", {
    method: "POST",
    useCookie: false,
    body: { fullName: "Plain Client", email: clientEmail, password: "Passw0rd123", confirmPassword: "Passw0rd123" },
  });
  record("client registered", r.json?.user?.role === "client", `role=${r.json?.user?.role}`);

  r = await call("/admin/technicians");
  record("client redirected off /admin/technicians", r.status === 307 && /login|dashboard/.test(r.location ?? ""), `${r.status} ${r.location ?? ""}`);

  r = await call("/technicians");
  record("client can still view public directory", r.status === 200, `status=${r.status}`);
} catch (err) {
  record("test execution", false, err.message);
} finally {
  try {
    await pool.query(`DELETE FROM technicians WHERE email=$1`, [techEmail]);
    await pool.query(`DELETE FROM users WHERE email LIKE $1`, [`%_${stamp}@example.com`]);
  } catch { /* ignore */ }
  await pool.end();
}

console.log(`\n${failures === 0 ? "ALL APPROVAL TESTS PASSED" : `${failures} TEST(S) FAILED`}`);
process.exit(failures === 0 ? 0 : 1);
