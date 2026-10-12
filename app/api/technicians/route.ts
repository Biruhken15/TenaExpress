import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const fullName = String(body.fullName ?? "").trim();
    const email = String(body.email ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const skill = String(body.skill ?? "").trim();
    const experienceYears = body.experienceYears
      ? Number(body.experienceYears)
      : null;
    const location = String(body.location ?? "").trim();
    const details = String(body.details ?? "").trim();

    if (!fullName || !email || !skill) {
      return NextResponse.json(
        { error: "Full name, email and skill are required." },
        { status: 400 }
      );
    }

    // Link the profile to the signed-in user when there is a session.
    const user = await getCurrentUser();

    await query(
      `INSERT INTO technicians (user_id, full_name, email, phone, skill, experience_years, location, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [user?.id ?? null, fullName, email, phone, skill, experienceYears, location, details]
    );

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error("technicians insert failed:", err);
    if (err?.code === "23505") {
      return NextResponse.json(
        { error: "A technician with this email already exists." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

