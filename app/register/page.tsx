"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthCard, linkClass, submitClass } from "@/components/AuthShell";
import { Field, inputClass } from "@/components/FormField";
import { useT } from "@/components/i18n/LangProvider";

export default function RegisterPage() {
  const router = useRouter();
  const t = useT();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || t("auth.register.failed"));

      router.push("/dashboard");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title={t("auth.register.title")}
      subtitle={t("auth.register.subtitle")}
      error={error}
      footer={
        <>
          {t("auth.haveAccount")}{" "}
          <Link href="/login" className={linkClass}>
            {t("auth.signIn")}
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label={t("auth.fullName")} htmlFor="fullName" required>
          <input
            id="fullName"
            name="fullName"
            autoComplete="name"
            required
            className={inputClass}
          />
        </Field>
        <Field label={t("auth.email")} htmlFor="email" required>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className={inputClass}
          />
        </Field>
        <Field label={t("auth.phone")} htmlFor="phone">
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            className={inputClass}
          />
        </Field>
        <Field label={t("auth.registerAs")} htmlFor="role">
          <select id="role" name="role" defaultValue="client" className={inputClass}>
            <option value="client">{t("auth.roleClient")}</option>
            <option value="technician">{t("auth.roleTechnician")}</option>
          </select>
        </Field>
        <Field label={t("auth.password")} htmlFor="password" required>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            className={inputClass}
          />
          <p className="mt-1 text-xs text-slate-500">
            {t("auth.passwordHint")}
          </p>
        </Field>
        <Field label={t("auth.confirmPassword")} htmlFor="confirmPassword" required>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            className={inputClass}
          />
        </Field>

        <button type="submit" disabled={submitting} className={submitClass}>
          {submitting ? t("auth.creatingAccount") : t("auth.createAccount")}
        </button>
      </form>
    </AuthCard>
  );
}
