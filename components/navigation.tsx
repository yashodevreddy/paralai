"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Scale, FileSearch, Library, FilePlus } from "lucide-react";
import { DEFAULT_USER } from "@/lib/types";

const navLinks = [
  { href: "/review", label: "Review", icon: FileSearch },
  { href: "/templates", label: "Templates", icon: Library },
  { href: "/generate", label: "Generate", icon: FilePlus },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="border-b border-gray-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Scale className="h-6 w-6 text-accent" />
            <span className="text-xl font-bold text-navy">ParaLai</span>
          </Link>

          <div className="flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = pathname.startsWith(link.href);
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-accent/10 text-accent"
                      : "text-gray-600 hover:bg-gray-100 hover:text-navy"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <div className="text-right">
              <p className="text-sm font-medium text-navy">{DEFAULT_USER.name}</p>
              <p className="text-xs text-gray-500">{DEFAULT_USER.firmName}</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-sm font-bold text-white">
              AS
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
