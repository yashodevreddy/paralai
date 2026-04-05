"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Loader2, FileCode, Tag, Variable, ArrowRight } from "lucide-react";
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
        <p className="text-gray-500">Template not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.push("/templates")}
          className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-navy"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-navy">{cleanDisplayName(template.title)}</h1>
          <p className="text-sm text-gray-500">Version {template.version}</p>
        </div>
      </div>

      {/* Template Info */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex flex-wrap gap-3">
          <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-3 py-1 text-sm font-medium text-accent">
            <FileCode className="h-4 w-4" />
            {template.category}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-600">
            <Tag className="h-4 w-4" />
            {template.jurisdiction}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-600">
            <Variable className="h-4 w-4" />
            {template.variables.length} variable{template.variables.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* Variables */}
      {template.variables.length > 0 && (
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="mb-3 text-sm font-semibold text-navy">
            Detected Variables
          </h3>
          <div className="flex flex-wrap gap-2">
            {template.variables.map((v) => (
              <span
                key={v}
                className="rounded-lg bg-accent/5 px-3 py-1.5 font-mono text-xs text-accent"
              >
                {`{{${v}}}`}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Template Text */}
      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 px-4 py-2.5">
          <h3 className="text-sm font-semibold text-navy">Template Content</h3>
        </div>
        <div
          className="prose prose-sm max-w-none px-8 py-6 max-h-[600px] overflow-y-auto"
          style={{
            fontFamily: "'Times New Roman', 'Georgia', serif",
            fontSize: "14px",
            lineHeight: "1.7",
            color: "#1a2744",
          }}
          dangerouslySetInnerHTML={{ __html: markdownToHtml(template.originalText) }}
        />
      </div>

      {/* Use This Template */}
      <button
        onClick={() => router.push(`/generate?path=A&templateId=${template.id}`)}
        className="flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent/90"
      >
        Use This Template
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
