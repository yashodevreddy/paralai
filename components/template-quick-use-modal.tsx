"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { X, Loader2, ArrowRight, Search } from "lucide-react";
import { Template } from "@/lib/types";
import { cleanDisplayName } from "@/lib/clean-name";
import { consumeGenerateStream, readErrorMessage } from "@/lib/sse-consumer";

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
  const [searchQuery, setSearchQuery] = useState("");

  const filledCount = useMemo(
    () => Object.values(values).filter((v) => v.trim()).length,
    [values]
  );

  const filteredSchema = useMemo(() => {
    if (!searchQuery.trim()) return template.variableSchema;
    const q = searchQuery.toLowerCase();
    return template.variableSchema.filter(
      (f) => f.label.toLowerCase().includes(q) || f.key.toLowerCase().includes(q)
    );
  }, [template.variableSchema, searchQuery]);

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
        throw new Error(await readErrorMessage(res, "Generation failed"));
      }

      const doc = await consumeGenerateStream(res);
      router.push(`/review/${doc.id}`);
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
          className="w-full max-w-lg rounded-r-4 border border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-900 shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-ink-200 dark:border-ink-800 px-5 py-4">
            <div>
              <h3 className="text-base font-semibold text-ink-900 dark:text-ink-100">
                {cleanDisplayName(template.title)}
              </h3>
              <p className="text-xs text-ink-500 dark:text-ink-400">{template.category} — v{template.version}</p>
            </div>
            <button
              onClick={onClose}
              aria-label="Close"
              className="rounded-lg p-1.5 text-ink-400 dark:text-ink-500 hover:bg-ink-100 dark:hover:bg-ink-800 hover:text-ink-900 dark:hover:text-ink-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="max-h-[60vh] overflow-y-auto p-5">
            {template.variableSchema.length === 0 ? (
              <p className="text-sm text-ink-500 dark:text-ink-400">
                This template has no variables. Click generate to create the document.
              </p>
            ) : (
              <div className="space-y-3">
                <div className="rounded-lg bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 px-3 py-2">
                  <p className="text-xs text-blue-700 dark:text-blue-300">
                    All fields are optional. Fill in what you know — unfilled fields will appear as blanks for you to complete later in the editor.
                  </p>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-ink-500 dark:text-ink-400">
                    {filledCount} of {template.variables.length} filled
                  </p>
                  {template.variables.length > 10 && (
                    <div className="relative">
                      <Search className="absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-ink-400 dark:text-ink-500" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search fields..."
                        className="w-44 rounded-md border border-ink-300 dark:border-ink-700 bg-white dark:bg-ink-900 py-1 pl-7 pr-2 text-xs text-ink-900 dark:text-ink-100 placeholder:text-ink-400 dark:placeholder:text-ink-600 focus:border-oxblood-700 focus:outline-none"
                      />
                    </div>
                  )}
                </div>
                {filteredSchema.map((field) => (
                  <div key={field.key}>
                    <label className="mb-1 block text-xs font-medium text-ink-600 dark:text-ink-300">
                      {field.label}
                      <span className="ml-1 font-normal text-ink-400 dark:text-ink-500">(optional)</span>
                    </label>
                    <input
                      type={field.type === "date" ? "date" : "text"}
                      value={values[field.key] || ""}
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                      className="w-full rounded-lg border border-ink-300 dark:border-ink-700 bg-white dark:bg-ink-900 px-3 py-2 text-sm text-ink-900 dark:text-ink-100 placeholder:text-ink-400 dark:placeholder:text-ink-600 focus:border-oxblood-700 focus:outline-none focus:ring-1 focus:ring-oxblood-700"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-ink-200 dark:border-ink-800 px-5 py-4">
            <p className="text-xs text-ink-400 dark:text-ink-500">
              {filledCount === 0 ? "Generate blank template" : `${filledCount} field${filledCount !== 1 ? "s" : ""} filled`}
            </p>
            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="rounded-lg px-4 py-2 text-sm text-ink-600 dark:text-ink-300 hover:bg-ink-100 dark:hover:bg-ink-800"
              >
                Cancel
              </button>
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="flex items-center gap-2 rounded-lg bg-oxblood-700 px-5 py-2 text-sm font-semibold text-white hover:bg-oxblood-700/90 disabled:opacity-50"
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
      </div>
    </>
  );
}
