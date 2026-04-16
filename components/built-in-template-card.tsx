"use client";

import { FileCode, Tag, Variable, ArrowRight, Copy, BookOpen } from "lucide-react";
import { BuiltInTemplate } from "@/lib/built-in-templates";

interface BuiltInTemplateCardProps {
  template: BuiltInTemplate;
  onQuickUse: () => void;
  onCustomize: () => void;
  isForking: boolean;
}

const categoryColors: Record<string, { badge: string; tint: string }> = {
  NDA: { badge: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300", tint: "bg-blue-50/40 dark:bg-blue-500/5" },
  "Employment Agreement": { badge: "bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300", tint: "bg-purple-50/40 dark:bg-purple-500/5" },
  "Service Agreement": { badge: "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300", tint: "bg-orange-50/40 dark:bg-orange-500/5" },
  "Lease Agreement": { badge: "bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300", tint: "bg-teal-50/40 dark:bg-teal-500/5" },
};

const defaultColors = { badge: "bg-stone-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-300", tint: "bg-stone-50/40 dark:bg-zinc-800/20" };

export default function BuiltInTemplateCard({
  template,
  onQuickUse,
  onCustomize,
  isForking,
}: BuiltInTemplateCardProps) {
  const colors = categoryColors[template.category] || defaultColors;

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-stone-200 ${colors.tint} bg-white shadow-card transition-all duration-200 hover:shadow-card-hover hover:border-stone-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700`}
      style={{ transform: "translateY(0)", transition: "transform 0.2s, box-shadow 0.2s, border-color 0.2s" }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}
    >
      <div className="p-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-light dark:bg-amber-500/15">
            <FileCode className="h-4 w-4 text-accent dark:text-amber-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-navy dark:text-zinc-100">
              {template.title}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400 line-clamp-2">
              {template.description}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${colors.badge}`}>
                <Tag className="h-3 w-3" />
                {template.category}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                <Variable className="h-3 w-3" />
                {template.variables.length} var{template.variables.length !== 1 ? "s" : ""}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400">
                <BookOpen className="h-3 w-3" />
                Built-in
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-2 px-4 pb-4">
        <button
          onClick={onQuickUse}
          className="btn-press flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-accent/30 bg-accent-light/40 py-1.5 text-xs font-semibold text-accent transition-all hover:bg-accent hover:text-white dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400 dark:hover:bg-amber-500 dark:hover:text-zinc-950"
        >
          Use Template
          <ArrowRight className="h-3 w-3" />
        </button>
        <button
          onClick={onCustomize}
          disabled={isForking}
          className="btn-press flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-all hover:bg-stone-50 hover:text-navy dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700 dark:hover:text-zinc-100 disabled:opacity-50"
        >
          <Copy className="h-3 w-3" />
          {isForking ? "Copying..." : "Customize"}
        </button>
      </div>
    </div>
  );
}
