import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { getLang, t } from "@/lib/i18n";
import LogoutButton from "@/components/LogoutButton";
import LanguageToggle from "@/components/i18n/LanguageToggle";
import GuidanceSection from "@/components/GuidanceSection";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [user, lang] = await Promise.all([getCurrentUser(), getLang()]);

  return (
    <main className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="w-full border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-6 py-4 flex items-center justify-between">
          <span className="text-xl font-bold text-brand-600">TenaExpress</span>
          {user ? (
            <div className="flex items-center gap-4">
              <Link
                href="/technicians"
                className="text-sm font-medium text-slate-700 hover:text-brand-600"
              >
                {t(lang, "nav.technicians")}
              </Link>
              {user.role === "admin" && (
                <Link
                  href="/admin"
                  className="text-sm font-medium text-slate-700 hover:text-brand-600"
                >
                  Admin
                </Link>
              )}
              <Link
                href="/dashboard"
                className="text-sm font-medium text-slate-700 hover:text-brand-600"
              >
                {t(lang, "nav.dashboard")}
              </Link>
              <Link
                href="/pricing"
                className="text-sm font-medium text-slate-700 hover:text-brand-600"
              >
                {t(lang, "nav.pricing")}
              </Link>
              <LanguageToggle />
              <LogoutButton className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition">
                {t(lang, "nav.logout")}
              </LogoutButton>
            </div>
          ) : (
            <nav className="flex items-center gap-4 text-sm">
              <Link href="/technicians" className="font-medium text-slate-700 hover:text-brand-600">
                {t(lang, "nav.technicians")}
              </Link>
              <Link href="/pricing" className="font-medium text-slate-700 hover:text-brand-600">
                {t(lang, "nav.pricing")}
              </Link>
              <LanguageToggle />
              <Link href="/login" className="font-medium text-slate-700 hover:text-brand-600">
                {t(lang, "nav.login")}
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-trust-700 px-3 py-1.5 font-medium text-white hover:bg-trust-800 transition"
              >
                {t(lang, "nav.signup")}
              </Link>
            </nav>
          )}
        </div>
      </header>

      {/* Hero + two centered options */}
      <section className="flex-1 flex flex-col items-center justify-center px-6 py-16">
        <h1 className="text-3xl sm:text-4xl font-bold text-center text-slate-900">
          {t(lang, "home.welcome")}
        </h1>
        <p className="mt-3 text-center text-slate-600 max-w-xl">
          {t(lang, "home.welcomeSub")}
        </p>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 w-full max-w-3xl">
          {/* Request for Care */}
          <Link
            href="/request-care"
            className="group rounded-2xl border border-slate-200 bg-white p-8 shadow-sm hover:shadow-md hover:border-brand-400 transition text-center"
          >
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-3xl">
              🏠
            </div>
            <h2 className="text-xl font-semibold text-slate-900">
              {t(lang, "home.requestTitle")}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {t(lang, "home.requestDesc")}
            </p>
            <span className="mt-4 inline-block text-brand-600 font-medium group-hover:underline">
              {t(lang, "home.requestCta")}
            </span>
          </Link>

          {/* Register as Technician */}
          <Link
            href="/register-technician"
            className="group rounded-2xl border border-slate-200 bg-white p-8 shadow-sm hover:shadow-md hover:border-brand-400 transition text-center"
          >
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-3xl">
              🔧
            </div>
            <h2 className="text-xl font-semibold text-slate-900">
              {t(lang, "home.techTitle")}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {t(lang, "home.techDesc")}
            </p>
            <span className="mt-4 inline-block text-brand-600 font-medium group-hover:underline">
              {t(lang, "home.techCta")}
            </span>
          </Link>
        </div>
      </section>

      {/* Healthcare guidance & patient support (bilingual) */}
      <GuidanceSection lang={lang} />

      <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500">
        {t(lang, "home.footer", { year: new Date().getFullYear() })}
      </footer>
    </main>
  );
}

