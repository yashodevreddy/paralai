"use client";

import { useState } from "react";
import Link from "next/link";
import { FileCode, Tag, Variable, Building2, User, ArrowRight, Trash2 } from "lucide-react";
import { cleanDisplayName } from "@/lib/clean-name";

interface TemplateCardProps {
  id: string;
  title: string;
  category: string;
  variableCount: number;
  version: number;
  scope?: "firm" | "personal";
  onQuickUse?: () => void;
  onDelete?: (id: string) => void;
}

const categoryColors: Record<string, { badge: string; tint: string }> = {
  NDA: { badge: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300", tint: "bg-blue-50/40 dark:bg-blue-500/5" },
  "Employment Agreement": { badge: "bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300", tint: "bg-purple-50/40 dark:bg-purple-500/5" },
  "Shareholder Agreement": { badge: "bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300", tint: "bg-teal-50/40 dark:bg-teal-500/5" },
  "Service Agreement": { badge: "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300", tint: "bg-orange-50/40 dark:bg-orange-500/5" },
  "Lease Agreement": { badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300", tint: "bg-emerald-50/40 dark:bg-emerald-500/5" },
  "Power of Attorney": { badge: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300", tint: "bg-rose-50/40 dark:bg-rose-500/5" },
  "Partnership Deed": { badge: "bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300", tint: "bg-cyan-50/40 dark:bg-cyan-500/5" },
};

const defaultColors = { badge: "bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-300", tint: "bg-ink-50/40 dark:bg-ink-800/20" };

export default function TemplateCard({
  id,
  title,
  category,
  variableCount,
  version,
  scope,
  onQuickUse,
  onDelete,
}: TemplateCardProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!showConfirm) {
      setShowConfirm(true);
      return;
    }

    setIsDeleting(true);
    try {
      const res = await fetch("/api/templates-delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId: id }),
      });
      if (res.ok) {
        onDelete?.(id);
      }
    } catch {
      // ignore
    } finally {
      setIsDeleting(false);
      setShowConfirm(false);
    }
  };

  const cancelDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowConfirm(false);
  };

  const colors = categoryColors[category] || defaultColors;

  return (
    <div className={`group relative overflow-hidden rounded-r-4 border border-ink-200 ${colors.tint} bg-white shadow-card transition-all duration-200 hover:shadow-card-hover hover:border-ink-300 dark:border-ink-800 dark:bg-ink-900 dark:hover:border-ink-700`}
      style={{ transform: "translateY(0)", transition: "transform 0.2s, box-shadow 0.2s, border-color 0.2s" }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}
    >
      <Link href={`/templates/${id}`}>
        <div className="p-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-oxblood-50 dark:bg-oxblood-500/15">
              <FileCode className="h-4 w-4 text-oxblood-700 dark:text-oxblood-400" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between">
                <p className="truncate text-sm font-medium text-ink-900 group-hover:text-oxblood-700 transition-colors dark:text-ink-100 dark:group-hover:text-oxblood-400">
                  {cleanDisplayName(title)}
                </p>
                {onDelete && (
                  <button
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="ml-2 rounded p-1 text-transparent transition-colors group-hover:text-ink-300 group-hover:hover:text-red-500 dark:group-hover:text-ink-600 dark:group-hover:hover:text-red-400"
                    title="Delete template"
                    aria-label="Delete template"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${colors.badge}`}>
                  <Tag className="h-3 w-3" />
                  {category}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-ink-200 bg-white px-2.5 py-0.5 text-xs font-medium text-ink-600 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-300">
                  <Variable className="h-3 w-3" />
                  {variableCount} var{variableCount !== 1 ? "s" : ""}
                </span>
                <span className="text-xs text-ink-400 dark:text-ink-500">v{version}</span>
                {scope && (
                  <span className="inline-flex items-center gap-1 text-xs text-ink-400 dark:text-ink-500">
                    {scope === "firm" ? <Building2 className="h-3 w-3" /> : <User className="h-3 w-3" />}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </Link>

      {/* Delete confirmation overlay */}
      {showConfirm && (
        <div
          className="absolute inset-0 z-10 flex items-center justify-center rounded-r-4 bg-white/95 backdrop-blur-sm dark:bg-ink-900/95"
          onClick={cancelDelete}
        >
          <div className="text-center" onClick={(e) => e.stopPropagation()}>
            <p className="text-xs font-medium text-ink-600 dark:text-ink-300">Delete this template?</p>
            <div className="mt-2.5 flex items-center justify-center gap-2">
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="btn-press rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-red-700"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
              <button
                onClick={cancelDelete}
                className="btn-press rounded-lg px-3.5 py-1.5 text-xs font-medium text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-700 dark:text-ink-400 dark:hover:bg-ink-800 dark:hover:text-ink-200"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Use button */}
      {onQuickUse && !showConfirm && (
        <div className="px-4 pb-4">
          <button
            onClick={(e) => { e.preventDefault(); onQuickUse(); }}
            className="btn-press flex w-full items-center justify-center gap-1.5 rounded-lg border border-oxblood-700/30 bg-oxblood-50/40 py-1.5 text-xs font-semibold text-oxblood-700 transition-all hover:bg-oxblood-700 hover:text-white dark:border-oxblood-500/30 dark:bg-oxblood-500/10 dark:text-oxblood-400 dark:hover:bg-oxblood-500 dark:hover:text-ink-950"
          >
            Use Template
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
}
