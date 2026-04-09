"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Loader2, FileCode, Tag, Variable, ArrowRight, Building2, User } from "lucide-react";
import { Template } from "@/lib/types";
import { cleanDisplayName } from "@/lib/clean-name";
import { markdownToHtml } from "@/lib/markdown-render";

export default function TemplateDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [template, setTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTemplate = async () => {
      try {
        const res = await fetch("/api/templates-list");
        if (res.ok) {
          const data = await res.json();
          const found = (data.templates as Template[]).find((t) => t.id === id);
          if (found) setTemplate(found);
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    loadTemplate();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  if (!template) {
    return (
      <div className="py-20 text-center">
        <p className="text-slate-500 dark:text-zinc-400">Template not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.push("/templates")}
          className="rounded-lg p-2 text-slate-400 dark:text-zinc-500 hover:bg-stone-100 dark:hover:bg-zinc-800 hover:text-navy dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-navy dark:text-zinc-100">{cleanDisplayName(template.title)}</h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400">Version {template.version}</p>
        </div>
      </div>

      {/* Template Info */}
      <div className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm">
        <div className="flex flex-wrap gap-3">
          <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 dark:bg-amber-500/15 px-3 py-1 text-sm font-medium text-accent dark:text-amber-400">
            <FileCode className="h-4 w-4" />
            {template.category}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 dark:bg-zinc-800 px-3 py-1 text-sm text-slate-600 dark:text-zinc-300">
            <Tag className="h-4 w-4" />
            {template.jurisdiction}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 dark:bg-zinc-800 px-3 py-1 text-sm text-slate-600 dark:text-zinc-300">
            <Variable className="h-4 w-4" />
            {template.variables.length} variable{template.variables.length !== 1 ? "s" : ""}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 dark:bg-zinc-800 px-3 py-1 text-sm text-slate-600 dark:text-zinc-300">
            {(template.scope || "firm") === "firm" ? <Building2 className="h-4 w-4" /> : <User className="h-4 w-4" />}
            {(template.scope || "firm") === "firm" ? "Firm" : "Personal"}
          </span>
        </div>
      </div>

      {/* Variables */}
      {template.variables.length > 0 && (
        <div className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm">
          <h3 className="mb-3 text-sm font-semibold text-navy dark:text-zinc-100">
            Detected Variables
          </h3>
          <div className="flex flex-wrap gap-2">
            {template.variables.map((v) => (
              <span
                key={v}
                className="rounded-lg bg-accent/5 dark:bg-amber-500/10 px-3 py-1.5 font-mono text-xs text-accent dark:text-amber-400"
              >
                {`{{${v}}}`}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Template Text */}
      <div className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
        <div className="border-b border-stone-100 dark:border-zinc-800 px-4 py-2.5">
          <h3 className="text-sm font-semibold text-navy dark:text-zinc-100">Template Content</h3>
        </div>
        <div
          className="prose prose-sm dark:prose-invert max-w-none px-8 py-6 max-h-[600px] overflow-y-auto text-slate-800 dark:text-zinc-100"
          style={{
            fontFamily: "'Times New Roman', 'Georgia', serif",
            fontSize: "14px",
            lineHeight: "1.7",
          }}
          dangerouslySetInnerHTML={{ __html: markdownToHtml(template.originalText) }}
        />
      </div>

      {/* Use This Template */}
      <button
        onClick={() => router.push(`/generate?path=A&templateId=${template.id}`)}
        className="flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent/90"
      >
        Use This Template
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
