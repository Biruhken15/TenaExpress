import Link from "next/link";
import { t } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n/config";
import type { SubscriptionPlanRow } from "@/lib/repositories/types";

/**
 * Pricing cards for the subscription models.
 *
 * Durations & prices come from the `subscription_plans` table (hardcoded in
 * db/schema.sql); the FEATURE LISTS below are intentionally frontend-only —
 * they are never stored in or served by the database.
 */
const FEATURES_BY_CODE: Record<string, string[]> = {
  "1day": [
    "Health Inquiry Consultation",
    "Hospital Recommendation",
    "Specialist/Department Recommendation",
    "Appointment Guidance",
    "Assigned Health Technician",
    "Patient-Technician Chat",
    "Medical Document Review",
    "Request Tracking",
    "Notifications & Updates",
  ],
  "3days": [
    "Everything in 1 Day Support",
    "Dedicated Health Technician",
    "Hospital Registration Assistance",
    "Hospital Navigation Support",
    "Appointment Follow-up",
    "Treatment Guidance",
    "Daily Communication",
    "Progress Monitoring",
    "Priority Technician Assignment",
  ],
  weekly: [
    "Everything in 3 Days Support",
    "Full Week Follow-up",
    "Laboratory Guidance",
    "Pharmacy Guidance",
    "Multiple Appointment Management",
    "Family Progress Updates",
    "Daily Technician Check-ins",
    "Case Progress Reports",
    "Priority Support",
    "Escalation Assistance",
  ],
  monthly: [
    "Everything in Weekly Support",
    "Dedicated Case Manager",
    "Unlimited Consultations",
    "Long-Term Treatment Follow-up",
    "Comprehensive Care Coordination",
    "Multi-Hospital Coordination",
    "Complete Patient Journey Support",
    "Family Status Updates",
    "Highest Priority Support",
    "Continuous Monitoring",
    "End-to-End Healthcare Assistance",
  ],
};

/** Card accent per plan code (brand palette). */
const ACCENTS: Record<string, { bar: string; badge: string; cta: string }> = {
  "1day": {
    bar: "bg-trust-600",
    badge: "bg-trust-50 text-trust-700",
    cta: "bg-trust-700 hover:bg-trust-800",
  },
  "3days": {
    bar: "bg-brand-500",
    badge: "bg-brand-50 text-brand-700",
    cta: "bg-brand-600 hover:bg-brand-700",
  },
  weekly: {
    bar: "bg-gold-500",
    badge: "bg-gold-50 text-gold-700",
    cta: "bg-gold-600 hover:bg-gold-700",
  },
  monthly: {
    bar: "bg-brand-700",
    badge: "bg-brand-50 text-brand-800",
    cta: "bg-brand-700 hover:bg-brand-800",
  },
};

const DEFAULT_ACCENT = ACCENTS["1day"];

function formatDuration(days: number): string {
  if (days === 1) return "1 Day";
  return `${days} Days`;
}

function formatPrice(price: string): string {
  const n = Number(price);
  return Number.isFinite(n) ? n.toLocaleString("en-US") : price;
}

export default function PricingPlans({
  plans,
  lang,
}: {
  plans: SubscriptionPlanRow[];
  lang: Lang;
}) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {plans.map((plan) => {
        const features = FEATURES_BY_CODE[plan.code] ?? [];
        const accent = ACCENTS[plan.code] ?? DEFAULT_ACCENT;

        return (
          <div
            key={plan.code}
            className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
          >
            {/* Colored top bar */}
            <div className={`h-1.5 w-full ${accent.bar}`} aria-hidden="true" />

            <div className="flex flex-1 flex-col p-6">
              {/* Plan name + duration */}
              <span
                className={`inline-block w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${accent.badge}`}
              >
                {formatDuration(plan.duration_days)}
              </span>
              <h2 className="mt-3 text-lg font-bold text-slate-900">{plan.name}</h2>

              {/* Price */}
              <p className="mt-3 flex items-baseline gap-1.5">
                <span className="text-3xl font-bold text-slate-900">
                  {formatPrice(plan.price)}
                </span>
                <span className="text-sm font-semibold text-slate-500">
                  {plan.currency}
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {t(lang, "pricing.duration")}: {formatDuration(plan.duration_days)}
              </p>

              {/* Features — hardcoded on the frontend only */}
              <h3 className="mt-5 text-sm font-semibold uppercase tracking-wide text-slate-500">
                {t(lang, "pricing.features")}
              </h3>
              <ul className="mt-3 flex-1 space-y-2 text-sm text-slate-600">
                {features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <span aria-hidden="true" className="mt-0.5 font-semibold text-brand-600">
                      ✓
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA — preselects the plan on the request form */}
              <Link
                href={`/request-care?plan=${encodeURIComponent(plan.code)}`}
                className={`mt-6 inline-block rounded-lg px-4 py-2.5 text-center font-medium text-white transition ${accent.cta}`}
              >
                {t(lang, "pricing.choosePlan", { name: plan.name })}
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}