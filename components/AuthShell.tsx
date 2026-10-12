"use client";

import Link from "next/link";
import { ReactNode } from "react";
import { useT } from "@/components/i18n/LangProvider";
import LanguageToggle from "@/components/i18n/LanguageToggle";

/** Shared chrome for the /login and /register pages. */
export function AuthCard({
  title,
  subtitle,
  error,
  success,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  error?: string | null;
  success?: string | null;
  children: ReactNode;
  footer: ReactNode;
}) {
  const t = useT();

  return (
    <main className="min-h-screen flex flex-col">
      <header className="w-full border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-3xl px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-brand-600">
            TenaExpress
          </Link>
          <div className="flex items-center gap-3">
            <LanguageToggle />
            <Link href="/" className="text-sm text-slate-500 hover:text-brand-600">
              {t("nav.backHome")}
            </Link>
          </div>
        </div>
      </header>

      <section className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          <p className="mt-1 text-sm text-slate-600">{subtitle}</p>

          {error && (
            <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
          {success && (
            <div className="mt-4 rounded-lg bg-brand-50 px-4 py-3 text-sm text-brand-700">
              {success}
            </div>
          )}

          <div className="mt-6">{children}</div>

          <p className="mt-6 text-center text-sm text-slate-600">{footer}</p>
        </div>
      </section>
    </main>
  );
}

export function Alert({
  tone,
  children,
}: {
  tone: "success" | "error" | "info";
  children: ReactNode;
}) {
  const tones = {
    success: "bg-brand-50 text-brand-700",
    error: "bg-red-50 text-red-700",
    info: "bg-slate-100 text-slate-700",
  } as const;
  return (
    <div className={`rounded-lg px-4 py-3 text-sm ${tones[tone]}`}>{children}</div>
  );
}

export const submitClass =
  "w-full rounded-lg bg-trust-700 px-4 py-2.5 font-medium text-white hover:bg-trust-800 disabled:opacity-60 transition";

export const linkClass = "text-trust-700 font-medium hover:underline";
