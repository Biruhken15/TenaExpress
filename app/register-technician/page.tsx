"use client";

import Link from "next/link";
import { useState } from "react";
import { Field, inputClass } from "@/components/FormField";

const skills = [
  "Nursing",
  "Elderly Care",
  "Baby Sitting",
  "Physiotherapy",
  "Cleaning",
  "Plumbing",
  "Electrical",
  "Other",
];

export default function RegisterTechnicianPage() {
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());

    try {
      const res = await fetch("/api/technicians", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to register.");
      setSuccess(true);
      form.reset();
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
          <Link href="/" className="text-sm text-slate-500 hover:text-brand-600">
            ← Back to home
          </Link>
        </div>
      </header>

      <section className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">
            Register as a Technician
          </h1>

          <p className="mt-1 text-sm text-slate-600">
            Join our network of professionals and start receiving care requests.
          </p>

          {success && (
            <div className="mt-4 rounded-lg bg-brand-50 px-4 py-3 text-sm text-brand-700">
              ✅ Your application has been submitted! An administrator will
              review it shortly, and you&apos;ll appear in the public directory
              once approved.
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
            <Field label="Skill / Profession" htmlFor="skill" required>
              <select id="skill" name="skill" required className={inputClass}>
                <option value="">Select your skill…</option>
                {skills.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Years of Experience" htmlFor="experienceYears">
              <input
                id="experienceYears"
                name="experienceYears"
                type="number"
                min={0}
                className={inputClass}
              />
            </Field>
            <Field label="Location" htmlFor="location">
              <input id="location" name="location" className={inputClass} />
            </Field>
            <Field label="About You" htmlFor="details">
              <textarea id="details" name="details" rows={4} className={inputClass} />
            </Field>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-trust-700 px-4 py-2.5 font-medium text-white hover:bg-trust-800 disabled:opacity-60 transition"
            >
              {submitting ? "Registering…" : "Register"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
