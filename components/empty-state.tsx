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
    <div className="flex flex-col items-center justify-center rounded-r-4 border border-dashed border-ink-300 bg-white/50 px-6 py-16 text-center dark:border-ink-800 dark:bg-ink-900/40">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-r-4 bg-ink-100 dark:bg-ink-800">
        <Icon className="h-7 w-7 text-ink-400 dark:text-ink-500" />
      </div>
      <h3 className="text-base font-semibold text-ink-900 dark:text-ink-100">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-ink-500 dark:text-ink-400">{description}</p>

      {(actionLabel && actionHref) && (
        <Link
          href={actionHref}
          className="btn-press mt-5 inline-flex items-center gap-2 rounded-lg bg-oxblood-700 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-oxblood-600"
        >
          {actionLabel}
        </Link>
      )}

      {(actionLabel && onAction && !actionHref) && (
        <button
          onClick={onAction}
          className="btn-press mt-5 inline-flex items-center gap-2 rounded-lg bg-oxblood-700 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-oxblood-600"
        >
          {actionLabel}
        </button>
      )}

      {secondaryLabel && secondaryHref && (
        <Link
          href={secondaryHref}
          className="mt-3 text-sm font-medium text-oxblood-700 hover:underline dark:text-oxblood-400"
        >
          {secondaryLabel}
        </Link>
      )}
    </div>
  );
}
