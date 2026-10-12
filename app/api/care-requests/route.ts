import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { plans } from "@/lib/repositories";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const fullName = String(body.fullName ?? "").trim();
    const email = String(body.email ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const careType = String(body.careType ?? "").trim();
    const location = String(body.location ?? "").trim();
    const details = String(body.details ?? "").trim();
    const planIdRaw = String(body.planId ?? "").trim();
    const planId = planIdRaw ? Number.parseInt(planIdRaw, 10) : null;

    if (!fullName || !email || !careType) {
      return NextResponse.json(
        { error: "Full name, email and care type are required." },
        { status: 400 }
      );
    }

    // The pricing model must be an active plan when one is provided.
    let validPlanId: number | null = null;
    if (planId !== null && Number.isInteger(planId) && planId > 0) {
      const plan = await plans.getActivePlanById(planId);
      if (plan) validPlanId = plan.id;
    }

    // Link the request to the signed-in user when there is a session.
    const user = await getCurrentUser();

    await query(
      `INSERT INTO care_requests (user_id, full_name, email, phone, care_type, plan_id, location, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [user?.id ?? null, fullName, email, phone, careType, validPlanId, location, details]
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("care-requests insert failed:", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

