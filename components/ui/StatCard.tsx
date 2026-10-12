import Link from "next/link";

/** Dashboard stat card. Renders as a link when `href` is provided. */
export default function StatCard({
  label,
  value,
  hint,
  tone = "brand",
  href,
}: {
  label: string;
  value: number | string;
  hint?: string;
  tone?: "brand" | "gold" | "emerald" | "rose" | "slate";
  href?: string;
}) {
  const tones: Record<string, string> = {
    brand: "text-brand-600",
    gold: "text-gold-600",
    emerald: "text-brand-600",
    rose: "text-rose-600",
    slate: "text-slate-700",
  };

  const body = (
    <>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className={`mt-2 text-3xl font-bold ${tones[tone]}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </>
  );

  const className =
    "block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition";
  const hover = "hover:border-brand-400 hover:shadow-md";

  return href ? (
    <Link href={href} className={`${className} ${hover}`}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}
