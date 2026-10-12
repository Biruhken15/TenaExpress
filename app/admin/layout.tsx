import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";

export const dynamic = "force-dynamic";

const nav = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/technicians", label: "Technicians" },
  { href: "/admin/care-requests", label: "Care requests" },
  { href: "/admin/users", label: "Users" },
];

/**
 * Admin shell. `requireAdmin` redirects anonymous users to /login and
 * non-admins to /dashboard, so every child page can trust the viewer is an
 * admin. It returns the admin user for the header.
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdmin("/admin");

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-xl font-bold text-brand-600">
              TenaExpress
            </Link>
            <span className="rounded-full bg-trust-700 px-2.5 py-0.5 text-xs font-semibold text-white">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-sm text-slate-500 hover:text-brand-600">
              My dashboard
            </Link>
            <span className="hidden sm:inline text-sm text-slate-500">{user.email}</span>
            <LogoutButton className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition" />
          </div>
        </div>
        <nav className="mx-auto max-w-6xl px-6">
          <ul className="flex gap-1 -mb-px">
            {nav.map((item) => (
              <li key={item.href}>
                <AdminNavLink href={item.href} label={item.label} />
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}

function AdminNavLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-block border-b-2 border-transparent px-3 py-2.5 text-sm font-medium text-slate-600 hover:border-slate-300 hover:text-slate-900"
    >
      {label}
    </Link>
  );
}
