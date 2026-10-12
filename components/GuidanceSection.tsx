import Link from "next/link";
import { t } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n/config";

type Step = {
  icon: string;
  titleKey: Parameters<typeof t>[1];
  descKey: Parameters<typeof t>[1];
  accent: { chip: string; icon: string };
};

const steps: Step[] = [
  {
    icon: "🏠",
    titleKey: "guide.step1Title",
    descKey: "guide.step1Desc",
    accent: { chip: "bg-trust-50 text-trust-700", icon: "bg-trust-50" },
  },
  {
    icon: "🚑",
    titleKey: "guide.step2Title",
    descKey: "guide.step2Desc",
    accent: { chip: "bg-brand-50 text-brand-700", icon: "bg-brand-50" },
  },
  {
    icon: "🩺",
    titleKey: "guide.step3Title",
    descKey: "guide.step3Desc",
    accent: { chip: "bg-gold-50 text-gold-700", icon: "bg-gold-50" },
  },
];

/**
 * "Healthcare Guidance and Patient Support Across Ethiopia" — home/dashboard
 * banner explaining the end-to-end journey (home city → Addis Ababa hospitals
 * → treatment). Bilingual: mandatory messages render in the active language
 * (English/Amharic) via the shared dictionaries.
 */
export default function GuidanceSection({ lang }: { lang: Lang }) {
  return (
    <section
      aria-labelledby="guidance-title"
      className="border-t border-slate-200 bg-gradient-to-b from-brand-50/70 via-white to-white"
    >
      <div className="mx-auto max-w-5xl px-6 py-16">
        {/* Heading block */}
        <div className="text-center">
          <span className="inline-block rounded-full bg-brand-600 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
            {t(lang, "guide.eyebrow")}
          </span>
          <h2
            id="guidance-title"
            className="mt-4 text-3xl sm:text-4xl font-bold text-slate-900"
          >
            {t(lang, "guide.title")}
          </h2>
          <p className="mx-auto mt-4 max-w-3xl text-slate-600 leading-relaxed">
            {t(lang, "guide.subtitle")}
          </p>
        </div>

        {/* Three-step patient journey */}
        <ol className="mt-12 grid gap-6 sm:grid-cols-3">
          {steps.map((step, index) => (
            <li
              key={step.titleKey}
              className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <span
                className={`absolute right-5 top-5 inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${step.accent.chip}`}
              >
                {index + 1}
              </span>
              <div
                className={`mb-4 flex h-14 w-14 items-center justify-center rounded-full text-3xl ${step.accent.icon}`}
              >
                <span aria-hidden="true">{step.icon}</span>
              </div>
              <h3 className="text-lg font-semibold text-slate-900">
                {t(lang, step.titleKey)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t(lang, step.descKey)}
              </p>
            </li>
          ))}
        </ol>

        {/* Call to action */}
        <div className="mt-10 text-center">
          <Link
            href="/request-care"
            className="inline-block rounded-lg bg-trust-700 px-6 py-3 font-medium text-white hover:bg-trust-800 transition"
          >
            {t(lang, "guide.cta")}
          </Link>
        </div>
      </div>
    </section>
  );
}
