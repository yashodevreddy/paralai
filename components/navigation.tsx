"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Library, FilePlus, LayoutDashboard, Menu, X, LogOut, Settings } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { ParaLaiWordmark } from "@/components/brand/Logo";
import { useState } from "react";

const navLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/review", label: "Documents", icon: FileText },
  { href: "/templates", label: "Templates", icon: Library },
  { href: "/generate", label: "Generate", icon: FilePlus },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function Navigation() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { userProfile, signOut } = useAuth();

  const displayName = userProfile?.name || "User";
  const firmName = userProfile?.firmName || "";
  const initials = displayName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);

  const sidebar = (
    <div className="flex h-full flex-col justify-between">
      <div>
        {/* Top accent bar */}
        <div className="h-[3px] bg-oxblood-700" />

        <Link href="/dashboard" className="flex items-center px-5 py-5">
          <ParaLaiWordmark size={22} />
        </Link>

        <nav className="mt-1 space-y-0.5 px-3">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                  active
                    ? "border-l-[3px] border-oxblood-700 bg-oxblood-50/60 text-oxblood-700 dark:bg-oxblood-500/10 dark:text-oxblood-400"
                    : "border-l-[3px] border-transparent text-ink-600 hover:bg-ink-50 hover:text-ink-900 dark:text-ink-400 dark:hover:bg-ink-800/60 dark:hover:text-ink-100"
                }`}
              >
                <Icon className={`h-[18px] w-[18px] ${active ? "text-oxblood-700 dark:text-oxblood-400" : "text-ink-400 dark:text-ink-500"}`} />
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-ink-200 px-4 py-4 dark:border-ink-800">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-oxblood-700 to-oxblood-600 text-sm font-bold text-white shadow-sm">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink-900 dark:text-ink-100">{displayName}</p>
            {firmName && <p className="truncate text-xs text-ink-500 dark:text-ink-500">{firmName}</p>}
          </div>
          <ThemeToggle />
          <button
            onClick={signOut}
            className="btn-press rounded-lg p-1.5 text-ink-400 transition-colors hover:bg-red-50 hover:text-red-500 dark:text-ink-500 dark:hover:bg-red-500/10 dark:hover:text-red-400"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:flex lg:w-60 lg:flex-col lg:border-r lg:border-ink-200 lg:bg-white dark:lg:border-ink-800 dark:lg:bg-ink-900">
        {sidebar}
      </aside>

      <div className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-ink-200 bg-white px-4 lg:hidden dark:border-ink-800 dark:bg-ink-900">
        <Link href="/dashboard" className="flex items-center">
          <ParaLaiWordmark size={20} />
        </Link>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg p-2 text-ink-600 hover:bg-ink-100 dark:text-ink-400 dark:hover:bg-ink-800"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm transition-opacity lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            className="fixed inset-y-0 left-0 z-50 w-60 bg-white shadow-modal transition-transform duration-300 lg:hidden dark:bg-ink-900"
            style={{ animation: "slideUp 0.2s ease-out" }}
          >
            {sidebar}
          </aside>
        </>
      )}

      <div className="h-14 lg:hidden" />
    </>
  );
}
