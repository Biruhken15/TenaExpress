import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { query } from "@/lib/db";
import {
  createSession,
  destroySession,
  getCurrentUser,
  sessionCookieOptions,
  SESSION_COOKIE,
} from "@/lib/auth";
import { verifyPassword } from "@/lib/password";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const rows = await query<{
      id: number;
      full_name: string;
      email: string;
      password_hash: string;
      role: "client" | "technician" | "admin";
    }>(
      `SELECT id, full_name, email, password_hash, role
         FROM users WHERE email = $1`,
      [email]
    );
    const user = rows[0];

    // Same generic message for both cases to avoid leaking which emails exist.
    if (!user || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    // Session fixation guard: drop any session already present on this request.
    const current = await getCurrentUser();
    if (current) {
      const store = await cookies();
      await destroySession(store.get(SESSION_COOKIE)?.value);
    }

    const token = await createSession(user.id);

    const res = NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
      },
    });
    res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
    return res;
  } catch (err) {
    console.error("login failed:", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
