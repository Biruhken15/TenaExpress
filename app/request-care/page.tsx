"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Field, inputClass } from "@/components/FormField";
import type { SubscriptionPlanRow } from "@/lib/repositories/types";

/**
 * Care types offered by the platform, aligned with its mission: end-to-end
 * healthcare guidance and patient support — before, during and after
 * hospital visits, including patients traveling to Addis Ababa.
 */
const careTypes = [
  "Hospital Identification & Recommendation",
  "Appointment Coordination",
  "Hospital Navigation in Addis Ababa",
  "Travel Guidance to Addis Ababa",
  "Hospital Visit Support (Before, During & After)",
  "Treatment Follow-up",
  "Health Consultation & Guidance",
  "Elderly & Vulnerable Patient Support",
  "Other",
];

function formatPlanLabel(plan: SubscriptionPlanRow): string {
  const price = Number(plan.price);
  const formatted = Number.isFinite(price)
    ? price.toLocaleString("en-US")
    : plan.price;
  const days = plan.duration_days === 1 ? "1 day" : `${plan.duration_days} days`;
  return `${plan.name} — ${formatted} ${plan.currency} (${days})`;
}

function RequestCareForm() {
  const params = useSearchParams();
  const presetPlanCode = params.get("plan");

  const [plans, setPlans] = useState<SubscriptionPlanRow[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load pricing models (durations & prices from the subscription_plans table).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/plans");
        if (!res.ok) return;
        const json = await res.json();
        if (cancelled) return;
        const rows: SubscriptionPlanRow[] = json.plans ?? [];
        setPlans(rows);
        // Preselect the model chosen on the pricing page (/request-care?plan=code).
        const match = presetPlanCode
          ? rows.find((p) => p.code === presetPlanCode)
          : undefined;
        if (match) setSelectedPlanId(String(match.id));
      } catch {
        // The form still works if plans cannot be loaded.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [presetPlanCode]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());

    try {
      const res = await fetch("/api/care-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to submit request.");
      setSuccess(true);
      form.reset();
      setSelectedPlanId("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen flex flex-col">
      <header className="w-full border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-3xl px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-brand-600">
            TenaExpress
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/pricing" className="font-medium text-slate-700 hover:text-brand-600">
              Pricing
            </Link>
            <Link href="/" className="text-slate-500 hover:text-brand-600">
              ← Back to home
            </Link>
          </div>
        </div>
      </header>

      <section className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">Request for Care</h1>
          <p className="mt-1 text-sm text-slate-600">
            Tell us what you need and we&apos;ll match you with a trusted
            technician.
          </p>

          {success && (
            <div className="mt-4 rounded-lg bg-brand-50 px-4 py-3 text-sm text-brand-700">
              ✅ Your care request has been submitted successfully!
            </div>
          )}
          {error && (
            <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Field label="Full Name" htmlFor="fullName" required>
              <input id="fullName" name="fullName" required className={inputClass} />
            </Field>
            <Field label="Email" htmlFor="email" required>
              <input
                id="email"
                name="email"
                type="email"
                required
                className={inputClass}
              />
            </Field>
            <Field label="Phone" htmlFor="phone">
              <input id="phone" name="phone" type="tel" className={inputClass} />
            </Field>
            <Field label="Type of Care" htmlFor="careType" required>
              <select id="careType" name="careType" required className={inputClass}>
                <option value="">Select care type…</option>
                {careTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Pricing Model" htmlFor="planId" required={plans.length > 0}>
              <select
                id="planId"
                name="planId"
                required={plans.length > 0}
                value={selectedPlanId}
                onChange={(e) => setSelectedPlanId(e.target.value)}
                className={inputClass}
              >
                <option value="">
                  {plans.length > 0 ? "Select pricing model…" : "Loading pricing models…"}
                </option>
                {plans.map((plan) => (
                  <option key={plan.id} value={plan.id}>
                    {formatPlanLabel(plan)}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-slate-500">
                <Link href="/pricing" className="text-trust-700 hover:underline">
                  View all plans & features →
                </Link>
              </p>
            </Field>
            <Field label="Location" htmlFor="location">
              <input id="location" name="location" className={inputClass} />
            </Field>
            <Field label="Details" htmlFor="details">
              <textarea id="details" name="details" rows={4} className={inputClass} />
            </Field>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-trust-700 px-4 py-2.5 font-medium text-white hover:bg-trust-800 disabled:opacity-60 transition"
            >
              {submitting ? "Submitting…" : "Submit Request"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

export default function RequestCarePage() {
  return (
    <Suspense fallback={null}>
      <RequestCareForm />
    </Suspense>
  );
}
