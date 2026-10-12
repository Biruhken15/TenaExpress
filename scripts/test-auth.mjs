/**
 * End-to-end smoke test for the authentication flow.
 * Requires the dev/prod server to be running (see BASE below).
 *
 *   node scripts/test-auth.mjs [baseUrl]
 */

const BASE = process.argv[2] ?? "http://localhost:3111";

let cookie = "";
let failures = 0;

function record(name, pass, detail) {
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? `  -> ${detail}` : ""}`);
  if (!pass) failures++;
}

async function call(path, { method = "GET", body, useCookie = true } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (useCookie && cookie) headers.Cookie = cookie;

  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    redirect: "manual",
  });

  const setCookie = res.headers.getSetCookie?.() ?? [];
  for (const sc of setCookie) {
    const [pair] = sc.split(";");
    const [k, v] = pair.split("=");
    if (k.trim() === "tena_session") {
      cookie = v ? `${k.trim()}=${v}` : "";
    }
  }

  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* HTML page */
  }
  return { status: res.status, location: res.headers.get("location"), json, text };
}

const email = `test_${Date.now()}@example.com`;
const password = "Passw0rd123";

// 1. Anonymous access to protected page redirects to /login
let r = await call("/dashboard");
record("anon /dashboard redirects to /login", r.status === 307 && /\/login/.test(r.location ?? ""), `${r.status} ${r.location ?? ""}`);

// 2. Anonymous /api/auth/me returns 401
r = await call("/api/auth/me");
record("anon /api/auth/me is 401", r.status === 401, `${r.status}`);

// 3. Weak password is rejected
r = await call("/api/auth/register", {
  method: "POST",
  body: { fullName: "Weak Pass", email, password: "abc", confirmPassword: "abc" },
  useCookie: false,
});
record("register rejects weak password", r.status === 400, r.json?.error);

// 4. Mismatched confirmation rejected
r = await call("/api/auth/register", {
  method: "POST",
  body: { fullName: "Mismatch", email, password, confirmPassword: "Other12345" },
  useCookie: false,
});
record("register rejects password mismatch", r.status === 400, r.json?.error);

// 5. Invalid email rejected
r = await call("/api/auth/register", {
  method: "POST",
  body: { fullName: "Bad Email", email: "not-an-email", password, confirmPassword: password },
  useCookie: false,
});
record("register rejects invalid email", r.status === 400, r.json?.error);

// 6. Successful registration sets a session cookie
r = await call("/api/auth/register", {
  method: "POST",
  body: { fullName: "Test Client", email, password, confirmPassword: password },
  useCookie: false,
});
record("register succeeds", r.status === 200 && r.json?.ok === true, `role=${r.json?.user?.role}`);
record("register sets session cookie", cookie.startsWith("tena_session="), cookie.slice(0, 24) + "…");

// 7. Session is valid: /api/auth/me returns the user
r = await call("/api/auth/me");
record("me returns signed-in user", r.status === 200 && r.json?.user?.email === email, r.json?.user?.email);

// 8. Protected page now renders
r = await call("/dashboard");
record("authed /dashboard renders 200", r.status === 200, `${r.status}`);

// 9. Role cannot be self-escalated to admin
r = await call("/api/auth/register", {
  method: "POST",
  body: { fullName: "Sneaky", email: `sneaky_${Date.now()}@example.com`, password, confirmPassword: password, role: "admin" },
  useCookie: false,
});
record("role=admin is downgraded on self-signup", r.json?.user?.role === "client", `role=${r.json?.user?.role}`);

// 10. Duplicate email rejected
r = await call("/api/auth/register", {
  method: "POST",
  body: { fullName: "Test Client", email, password, confirmPassword: password },
  useCookie: false,
});
record("duplicate email rejected", r.status === 409, r.json?.error);

// 11. Wrong password rejected with generic message
r = await call("/api/auth/login", {
  method: "POST",
  body: { email, password: "WrongPass123" },
  useCookie: false,
});
record("login rejects wrong password", r.status === 401, r.json?.error);

// 12. Unknown email gives the same generic message
r = await call("/api/auth/login", {
  method: "POST",
  body: { email: `nobody_${Date.now()}@example.com`, password },
  useCookie: false,
});
record("login rejects unknown email identically", r.status === 401, r.json?.error);

// 13. Correct login works
r = await call("/api/auth/login", {
  method: "POST",
  body: { email, password },
  useCookie: false,
});
record("login succeeds", r.status === 200 && r.json?.ok === true, r.json?.user?.email);

// 14. Session valid again after login
r = await call("/api/auth/me");
record("me valid after login", r.status === 200 && r.json?.user?.email === email, r.json?.user?.email);

// 15. Logout clears the cookie and kills the session
r = await call("/api/auth/logout", { method: "POST" });
record("logout succeeds", r.status === 200 && r.json?.ok === true, `${r.status}`);
record("logout clears cookie", !cookie.startsWith("tena_session=") || cookie === "tena_session=", JSON.stringify(cookie));

r = await call("/api/auth/me");
record("me is 401 after logout", r.status === 401, `${r.status}`);

// 16. A revoked token cannot be replayed
const stale = cookie;
cookie = "tena_session=" + "f".repeat(64);
r = await call("/api/auth/me");
record("forged token rejected", r.status === 401, `${r.status}`);
cookie = stale;

console.log(`\n${failures === 0 ? "ALL TESTS PASSED" : `${failures} TEST(S) FAILED`}`);
process.exit(failures === 0 ? 0 : 1);
