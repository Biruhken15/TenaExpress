import { NextResponse } from "next/server";
import { plans } from "@/lib/repositories";

export const dynamic = "force-dynamic";

/**
 * Public list of active pricing models (durations & prices from the database).
 * Feature lists are intentionally NOT included — they are frontend-only.
 */
export async function GET() {
  try {
    const rows = await plans.listActivePlans();
    return NextResponse.json({ plans: rows });
  } catch (err) {
    console.error("plans list failed:", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}