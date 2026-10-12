import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { createSession, sessionCookieOptions, SESSION_COOKIE, type Role } from "@/lib/auth";
import { hashPassword, isValidEmail, passwordProblem } from "@/lib/password";

const SELF_SIGNUP_ROLES: Role[] = ["client", "technician"];
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const fullName = String(body.fullName ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const phone = String(body.phone ?? "").trim();
    const password = String(body.password ?? "");
    const confirmPassword = String(body.confirmPassword ?? password);
    const requestedRole = String(body.role ?? "client").trim();
    // "admin" can never be self-assigned; it is granted by the seed script.
    const role: Role = (SELF_SIGNUP_ROLES as string[]).includes(requestedRole)
      ? (requestedRole as Role)
      : "client";

    if (!fullName || !email || !password) {
      return NextResponse.json(
        { error: "Full name, email and password are required." },
        { status: 400 }
      );
    }
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    const problem = passwordProblem(password);
    if (problem) {
      return NextResponse.json({ error: problem }, { status: 400 });
    }
    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: "Passwords do not match." },
        { status: 400 }
      );
    }

    const existing = await query(`SELECT 1 FROM users WHERE email = $1`, [email]);
    if (existing.length > 0) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const rows = await query<{ id: number }>(
      `INSERT INTO users (full_name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [fullName, email, phone, hashPassword(password), role]
    );
    const userId = rows[0].id;

    const token = await createSession(userId);

    const res = NextResponse.json({
      ok: true,
      user: { id: userId, fullName, email, role },
    });
    res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
    return res;
  } catch (err: any) {
    console.error("register failed:", err);
    if (err?.code === "23505") {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
