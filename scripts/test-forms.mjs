/**
 * Verifies the two public submission endpoints (care requests + technician
 * registration), both anonymously and while signed in.
 *
 *   node scripts/test-forms.mjs [baseUrl]
 */

import pg from "pg";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.argv[2] ?? "http://localhost:3114";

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
  return { status: res.status, json, text };
}

const stamp = Date.now();

// ---- Anonymous care request (the endpoint that was returning 500) ----------
let r = await call("/api/care-requests", {
  method: "POST",
  body: {
    fullName: "Anon Requester",
    email: `anon_${stamp}@example.com`,
    phone: "0900112233",
    careType: "Nursing",
    location: "Addis Ababa",
    details: "Needs help this week.",
  },
  useCookie: false,
});
record("anonymous care request succeeds", r.status === 200 && r.json?.ok === true, `status=${r.status} ${JSON.stringify(r.json ?? {}).slice(0, 120)}`);

// ---- Signed-in care request links user_id ----------------------------------
const email = `form_${stamp}@example.com`;
r = await call("/api/auth/register", {
  method: "POST",
  body: { fullName: "Form Tester", email, password: "Passw0rd123", confirmPassword: "Passw0rd123" },
  useCookie: false,
});
record("signed-in user created for form test", r.status === 200 && cookie.startsWith("tena_session="), `status=${r.status}`);

r = await call("/api/care-requests", {
  method: "POST",
  body: {
    fullName: "Signed Requester",
    email: `signed_${stamp}@example.com`,
    phone: "0900445566",
    careType: "Elderly Care",
    location: "Addis Ababa",
    details: "Signed-in submission.",
  },
});
record("signed-in care request succeeds", r.status === 200 && r.json?.ok === true, `status=${r.status}`);

// ---- Technician registration ------------------------------------------------
r = await call("/api/technicians", {
  method: "POST",
  body: {
    fullName: "Tech Tester",
    email: `tech_${stamp}@example.com`,
    phone: "0911998877",
    skill: "Plumbing",
    experienceYears: 5,
    location: "Addis Ababa",
    details: "Available weekends.",
  },
  useCookie: false,
});
record("anonymous technician registration succeeds", r.status === 200 && r.json?.ok === true, `status=${r.status} ${JSON.stringify(r.json ?? {}).slice(0, 120)}`);

// ---- Validation still enforced ---------------------------------------------
r = await call("/api/care-requests", {
  method: "POST",
  body: { fullName: "", email: "", careType: "" },
  useCookie: false,
});
record("care request validates required fields", r.status === 400, `status=${r.status} ${r.json?.error}`);

r = await call("/api/technicians", {
  method: "POST",
  body: { fullName: "", email: "", skill: "" },
  useCookie: false,
});
record("technician validates required fields", r.status === 400, `status=${r.status} ${r.json?.error}`);

// ---- Verify rows persisted (and user_id linked for the signed-in one) ------
const envPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".env.local");
const conn = readFileSync(envPath, "utf8").match(/DATABASE_URL=(.*)/)[1].trim();
const pool = new pg.Pool({ connectionString: conn });

try {
  const cr = await pool.query(
    `SELECT id, full_name, user_id FROM care_requests WHERE email LIKE $1 ORDER BY id DESC LIMIT 1`,
    [`%_${stamp}@example.com`]
  );
  record("care request persisted", cr.rowCount >= 1, `id=${cr.rows[0]?.id} user_id=${cr.rows[0]?.user_id}`);

  const linked = await pool.query(
    `SELECT c.user_id FROM care_requests c
       JOIN users u ON u.id = c.user_id
      WHERE c.email = $1`,
    [`signed_${stamp}@example.com`]
  );
  record("signed-in care request linked to user_id", linked.rowCount === 1, `user_id=${linked.rows[0]?.user_id}`);

  const tech = await pool.query(
    `SELECT id, full_name, skill FROM technicians WHERE email = $1`,
    [`tech_${stamp}@example.com`]
  );
  record("technician persisted", tech.rowCount === 1, `id=${tech.rows[0]?.id} skill=${tech.rows[0]?.skill}`);

  // cleanup
  await pool.query(`DELETE FROM care_requests WHERE email LIKE $1`, [`%_${stamp}@example.com`]);
  await pool.query(`DELETE FROM technicians WHERE email = $1`, [`tech_${stamp}@example.com`]);
  await pool.query(`DELETE FROM users WHERE email = $1`, [email]);
  console.log("      (test rows cleaned up)");
} catch (err) {
  record("DB verification", false, err.message);
} finally {
  await pool.end();
}

console.log(`\n${failures === 0 ? "ALL FORM TESTS PASSED" : `${failures} TEST(S) FAILED`}`);
process.exit(failures === 0 ? 0 : 1);
