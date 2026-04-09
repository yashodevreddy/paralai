"use client";

import { LucideIcon } from "lucide-react";
import Link from "next/link";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  secondaryHref?: string;
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  secondaryLabel,
  secondaryHref,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white/50 px-6 py-16 text-center dark:border-zinc-800 dark:bg-zinc-900/40">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-stone-100 dark:bg-zinc-800">
        <Icon className="h-7 w-7 text-stone-400 dark:text-zinc-500" />
      </div>
      <h3 className="text-base font-semibold text-navy dark:text-zinc-100">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-slate-500 dark:text-zinc-400">{description}</p>

      {(actionLabel && actionHref) && (
        <Link
          href={actionHref}
          className="btn-press mt-5 inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-amber-600"
        >
          {actionLabel}
        </Link>
      )}

      {(actionLabel && onAction && !actionHref) && (
        <button
          onClick={onAction}
          className="btn-press mt-5 inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-amber-600"
        >
          {actionLabel}
        </button>
      )}

      {secondaryLabel && secondaryHref && (
        <Link
          href={secondaryHref}
          className="mt-3 text-sm font-medium text-accent hover:underline dark:text-amber-400"
        >
          {secondaryLabel}
        </Link>
      )}
    </div>
  );
}
