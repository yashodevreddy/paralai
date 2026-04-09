"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { X, Loader2, ArrowRight } from "lucide-react";
import { Template } from "@/lib/types";
import { cleanDisplayName } from "@/lib/clean-name";

interface TemplateQuickUseModalProps {
  template: Template;
  onClose: () => void;
}

export default function TemplateQuickUseModal({ template, onClose }: TemplateQuickUseModalProps) {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    template.variables.forEach((v) => { initial[v] = ""; });
    return initial;
  });
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          generationPath: "A",
          templateId: template.id,
          variables: values,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Generation failed");
      }

      const data = await res.json();
      router.push(`/generate/${data.document.id}?path=A`);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/40" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="w-full max-w-lg rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-stone-200 dark:border-zinc-800 px-5 py-4">
            <div>
              <h3 className="text-base font-semibold text-navy dark:text-zinc-100">
                {cleanDisplayName(template.title)}
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">{template.category} — v{template.version}</p>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 dark:text-zinc-500 hover:bg-stone-100 dark:hover:bg-zinc-800 hover:text-navy dark:hover:text-zinc-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="max-h-[60vh] overflow-y-auto p-5">
            {template.variableSchema.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-zinc-400">
                This template has no variables. Click generate to create the document.
              </p>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Fill in the variables below to generate your document.
                </p>
                {template.variableSchema.map((field) => (
                  <div key={field.key}>
                    <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-zinc-300">
                      {field.label}
                    </label>
                    <input
                      type={field.type === "date" ? "date" : "text"}
                      value={values[field.key] || ""}
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                      className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-navy dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 border-t border-stone-200 dark:border-zinc-800 px-5 py-4">
            <button
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm text-slate-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="flex items-center gap-2 rounded-lg bg-accent px-5 py-2 text-sm font-semibold text-white hover:bg-accent/90 disabled:opacity-50"
            >
              {isGenerating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowRight className="h-4 w-4" />
              )}
              Generate
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
