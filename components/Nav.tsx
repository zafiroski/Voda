"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import type { Role } from "@/lib/domain";

type NavUser = { name?: string | null; role: Role };

const LINKS: { href: string; label: string; adminOnly?: boolean }[] = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/readings/new", label: "New reading" },
  { href: "/readings", label: "Readings" },
  { href: "/reports", label: "Reports" },
  { href: "/admin/cities", label: "Cities", adminOnly: true },
  { href: "/admin/parameters", label: "Parameters", adminOnly: true },
  { href: "/admin/users", label: "Users", adminOnly: true },
];

const Nav = ({ user }: { user: NavUser }) => {
  const pathname = usePathname();
  const links = LINKS.filter((l) => !l.adminOnly || user.role === "ADMIN");

  return (
    <nav className="border-b border-slate-200 bg-white print:hidden">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex h-14 items-center justify-between gap-4">
          <div className="flex items-center gap-1 overflow-x-auto">
            <Link href="/dashboard" className="mr-3 flex shrink-0 items-center gap-1.5">
              <span className="text-xl">💧</span>
              <span className="font-bold text-sky-700">Voda</span>
            </Link>
            {links.map((l) => {
              const active =
                pathname === l.href ||
                (l.href !== "/dashboard" && pathname.startsWith(l.href));
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`shrink-0 rounded-md px-3 py-1.5 text-sm font-medium ${
                    active
                      ? "bg-sky-100 text-sky-800"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden text-sm text-slate-500 sm:inline">
              {user.name}
            </span>
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Nav;
