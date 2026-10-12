import Link from "next/link";
import { getLang, t } from "@/lib/i18n";
import { plans } from "@/lib/repositories";
import LanguageToggle from "@/components/i18n/LanguageToggle";
import PricingPlans from "@/components/PricingPlans";

export const dynamic = "force-dynamic";

/**
 * Public pricing page: the four subscription models (durations & prices from
 * the `subscription_plans` table; feature lists frontend-only).
 */
export default async function PricingPage() {
  const [lang, planRows] = await Promise.all([getLang(), plans.listActivePlans()]);

  return (
    <main className="min-h-screen flex flex-col bg-slate-50">
      <header className="w-full border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-brand-600">
            TenaExpress
          </Link>
          <div className="flex items-center gap-3">
            <LanguageToggle />
            <Link href="/" className="text-sm text-slate-500 hover:text-brand-600">
              {t(lang, "nav.backHome")}
            </Link>
          </div>
        </div>
      </header>

      <section className="flex-1 px-6 py-12">
        <div className="mx-auto max-w-6xl">
          {/* Heading */}
          <div className="text-center">
            <span className="inline-block rounded-full bg-trust-700 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
              {t(lang, "nav.pricing")}
            </span>
            <h1 className="mt-4 text-3xl sm:text-4xl font-bold text-slate-900">
              {t(lang, "pricing.title")}
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-slate-600">
              {t(lang, "pricing.subtitle")}
            </p>
          </div>

          {/* Subscription models */}
          <div className="mt-10">
            {planRows.length > 0 ? (
              <PricingPlans plans={planRows} lang={lang} />
            ) : (
              <p className="text-center text-sm text-slate-500">
                Pricing models are being updated. Please check back soon.
              </p>
            )}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500">
        {t(lang, "home.footer", { year: new Date().getFullYear() })}
      </footer>
    </main>
  );
}