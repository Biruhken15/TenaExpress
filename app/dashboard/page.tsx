import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getLang, t, type Lang } from "@/lib/i18n";
import { technicians } from "@/lib/repositories";
import { Alert } from "@/components/AuthShell";
import LogoutButton from "@/components/LogoutButton";
import LanguageToggle from "@/components/i18n/LanguageToggle";
import GuidanceSection from "@/components/GuidanceSection";

export const dynamic = "force-dynamic";

/** Signed-in user's home. Admins are pointed to the dedicated admin area. */
export default async function DashboardPage() {
  const [user, lang] = await Promise.all([requireUser("/dashboard"), getLang()]);

  // Technicians see the status of their own application.
  const myApplication =
    user.role === "technician"
      ? await technicians.getTechnicianByUserId(user.id)
      : null;

  return (
    <main className="min-h-screen flex flex-col bg-slate-50">
      <header className="w-full border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-brand-600">
            TenaExpress
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/technicians" className="text-sm text-slate-500 hover:text-brand-600">
              {t(lang, "nav.technicians")}
            </Link>
            <Link href="/pricing" className="text-sm text-slate-500 hover:text-brand-600">
              {t(lang, "nav.pricing")}
            </Link>
            {user.role === "admin" && (
              <Link href="/admin" className="text-sm font-medium text-trust-700 hover:underline">
                Admin area
              </Link>
            )}
            <LanguageToggle />
            <LogoutButton className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition">
              {t(lang, "nav.logout")}
            </LogoutButton>
          </div>
        </div>
      </header>

      <section className="flex-1 px-6 py-10">
        <div className="mx-auto max-w-5xl space-y-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h1 className="text-2xl font-bold text-slate-900">
              {t(lang, "dash.welcome", { name: user.fullName })}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {t(lang, "dash.signedIn", { email: user.email })}
            </p>
            <span className="mt-3 inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
              {t(lang, `dash.role.${user.role}` as Parameters<typeof t>[1])}
            </span>
          </div>

          {user.role === "admin" && (
            <Alert tone="info">
              You have administrator access.{" "}
              <Link href="/admin" className="font-medium text-trust-700 underline">
                Open the admin area →
              </Link>
            </Alert>
          )}

          {myApplication && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">
                {t(lang, "dash.appTitle")}
              </h2>
              <ApplicationStatus lang={lang} status={myApplication.status} />
              <p className="mt-3 text-sm text-slate-600">
                {t(lang, "dash.skill")}:{" "}
                <span className="font-medium">{myApplication.skill}</span>
                {myApplication.location ? ` · ${myApplication.location}` : ""}
              </p>
              {myApplication.status === "pending" && (
                <p className="mt-2 text-sm text-slate-500">
                  {t(lang, "dash.pendingNote")}
                </p>
              )}
              {myApplication.status === "approved" && (
                <Link
                  href="/technicians"
                  className="mt-3 inline-block text-sm font-medium text-trust-700 hover:underline"
                >
                  {t(lang, "dash.viewListing")}
                </Link>
              )}
              {myApplication.status === "rejected" && (
                <p className="mt-2 text-sm text-slate-500">
                  {t(lang, "dash.rejectedNote")}
                </p>
              )}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Link
              href="/request-care"
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-brand-400 hover:shadow-md transition"
            >
              <h2 className="text-lg font-semibold text-slate-900">
                {t(lang, "dash.requestTitle")}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {t(lang, "dash.requestDesc")}
              </p>
            </Link>
            <Link
              href="/register-technician"
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-brand-400 hover:shadow-md transition"
            >
              <h2 className="text-lg font-semibold text-slate-900">
                {myApplication
                  ? t(lang, "dash.updateTech")
                  : t(lang, "dash.registerTech")}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {myApplication
                  ? t(lang, "dash.techUpdateDesc")
                  : t(lang, "dash.techDesc")}
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* Healthcare guidance & patient support (bilingual) */}
      <GuidanceSection lang={lang} />
    </main>
  );
}

function ApplicationStatus({
  lang,
  status,
}: {
  lang: Lang;
  status: "pending" | "approved" | "rejected";
}) {
  const map = {
    pending: { cls: "bg-gold-50 text-gold-700", key: "dash.status.pending" },
    approved: { cls: "bg-brand-50 text-brand-700", key: "dash.status.approved" },
    rejected: { cls: "bg-rose-50 text-rose-700", key: "dash.status.rejected" },
  } as const;
  const { cls, key } = map[status];
  return (
    <span
      className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${cls}`}
    >
      {t(lang, key)}
    </span>
  );
}
