"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FileText, PenTool, Loader2, ArrowRight } from "lucide-react";
import { Template, ExtractedContext } from "@/lib/types";

function GenerateContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedPath, setSelectedPath] = useState<"A" | "B" | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [variableValues, setVariableValues] = useState<Record<string, string>>({});
  const [description, setDescription] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [descriptionError, setDescriptionError] = useState("");
  const [prefilledContext, setPrefilledContext] = useState<ExtractedContext | null>(null);

  // Handle Bridge 1 and URL params
  useEffect(() => {
    const bridge = searchParams.get("bridge");
    const contextStr = searchParams.get("context");
    const pathParam = searchParams.get("path");
    const templateIdParam = searchParams.get("templateId");

    if (bridge === "review" && contextStr) {
      try {
        const context = JSON.parse(decodeURIComponent(contextStr)) as ExtractedContext;
        setPrefilledContext(context);
      } catch {
        // ignore
      }
    }

    if (pathParam === "A") {
      setSelectedPath("A");
      if (templateIdParam) {
        setSelectedTemplateId(templateIdParam);
      }
    }
  }, [searchParams]);

  // Load templates
  useEffect(() => {
    const loadTemplates = async () => {
      try {
        const res = await fetch("/api/templates-list");
        if (res.ok) {
          const data = await res.json();
          setTemplates(data.templates || []);
        }
      } catch {
        // ignore
      }
    };
    loadTemplates();
  }, []);

  // Load selected template details
  useEffect(() => {
    if (selectedTemplateId) {
      const tmpl = templates.find((t) => t.id === selectedTemplateId);
      if (tmpl) {
        setSelectedTemplate(tmpl);
        // Pre-fill variables from context
        const initial: Record<string, string> = {};
        tmpl.variables.forEach((v) => {
          if (prefilledContext) {
            const key = v.toLowerCase();
            if (key.includes("party") && key.includes("1"))
              initial[v] = prefilledContext.parties.party1;
            else if (key.includes("party") && key.includes("2"))
              initial[v] = prefilledContext.parties.party2;
            else if (key.includes("jurisdiction"))
              initial[v] = prefilledContext.jurisdiction;
            else if (key.includes("date"))
              initial[v] = prefilledContext.effectiveDate;
            else if (key.includes("governing") || key.includes("law"))
              initial[v] = prefilledContext.governingLaw;
            else initial[v] = "";
          } else {
            initial[v] = "";
          }
        });
        setVariableValues(initial);
      }
    }
  }, [selectedTemplateId, templates, prefilledContext]);

  const handleGenerate = async () => {
    if (selectedPath === "B") {
      if (!description.trim()) {
        setDescriptionError("Please describe the document you need.");
        return;
      }
      if (description.trim().length < 20) {
        setDescriptionError("Please provide at least 20 characters so the AI can generate a useful document.");
        return;
      }
      setDescriptionError("");
    }
    setIsGenerating(true);
    try {
      const body: Record<string, unknown> = {
        generationPath: selectedPath,
      };

      if (selectedPath === "A") {
        body.templateId = selectedTemplateId;
        body.variables = variableValues;
      } else {
        body.description = description;
        if (prefilledContext) {
          body.prefilledContext = prefilledContext;
        }
      }

      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Generation failed");
      }

      const data = await res.json();
      router.push(`/generate/${data.document.id}?path=${selectedPath}`);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setIsGenerating(false);
    }
  };

  // Pre-fill description for Path B when coming from Bridge 1
  useEffect(() => {
    if (prefilledContext && selectedPath === "B" && !description) {
      setDescription(
        `Draft a ${prefilledContext.documentType} between ${prefilledContext.parties.party1} and ${prefilledContext.parties.party2}, governed by ${prefilledContext.governingLaw}, jurisdiction ${prefilledContext.jurisdiction}, effective ${prefilledContext.effectiveDate}.`
      );
    }
  }, [prefilledContext, selectedPath, description]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Generate Document</h1>
        <p className="mt-1 text-sm text-gray-500">
          Create a legal document from a template or plain English description
        </p>
      </div>

      {/* Pre-filled context banner */}
      {prefilledContext && (
        <div className="rounded-xl border border-accent/20 bg-accent/5 p-4">
          <p className="text-sm font-medium text-accent">
            Context carried from document review
          </p>
          <p className="mt-1 text-xs text-gray-600">
            {prefilledContext.documentType} — {prefilledContext.parties.party1} &{" "}
            {prefilledContext.parties.party2} — {prefilledContext.jurisdiction}
          </p>
        </div>
      )}

      {/* Path Selection */}
      {!selectedPath && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <button
            onClick={() => setSelectedPath("A")}
            className="group flex flex-col items-start rounded-xl border border-gray-200 bg-white p-6 text-left transition-all hover:border-accent/30 hover:shadow-lg"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <FileText className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-semibold text-navy">
              Path A: Use a Template
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Select a template, fill in variables, and generate a consistent document
            </p>
            <span className="mt-4 flex items-center gap-1 text-sm font-medium text-accent">
              Select template
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </button>

          <button
            onClick={() => setSelectedPath("B")}
            className="group flex flex-col items-start rounded-xl border border-gray-200 bg-white p-6 text-left transition-all hover:border-accent/30 hover:shadow-lg"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600">
              <PenTool className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-semibold text-navy">
              Path B: Describe What You Need
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Describe the document in plain English and let AI draft it with assumption markers
            </p>
            <span className="mt-4 flex items-center gap-1 text-sm font-medium text-accent">
              Start describing
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </button>
        </div>
      )}

      {/* Path A: Template Selection and Variables */}
      {selectedPath === "A" && (
        <div className="space-y-4">
          <button
            onClick={() => {
              setSelectedPath(null);
              setSelectedTemplateId("");
              setSelectedTemplate(null);
            }}
            className="text-sm text-accent hover:underline"
          >
            &larr; Back to path selection
          </button>

          {!selectedTemplate ? (
            <div className="rounded-xl border border-gray-200 bg-white p-6">
              <h3 className="mb-4 text-sm font-semibold text-navy">
                Select a Template
              </h3>
              {templates.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No templates available. Upload templates first in the Template Library.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {templates.map((tmpl) => (
                    <button
                      key={tmpl.id}
                      onClick={() => setSelectedTemplateId(tmpl.id)}
                      className="flex flex-col items-start rounded-lg border border-gray-200 p-4 text-left transition-all hover:border-accent/30 hover:bg-accent/5"
                    >
                      <p className="text-sm font-medium text-navy">{tmpl.title}</p>
                      <p className="mt-0.5 text-xs text-gray-500">
                        {tmpl.category} — {tmpl.variables.length} variables — v{tmpl.version}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-gray-200 bg-white p-6">
              <h3 className="mb-4 text-sm font-semibold text-navy">
                Fill in Variables for: {selectedTemplate.title}
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {selectedTemplate.variableSchema.map((field) => (
                  <div key={field.key}>
                    <label className="mb-1 block text-xs font-medium text-gray-600">
                      {field.label}
                    </label>
                    <input
                      type={field.type === "date" ? "date" : "text"}
                      value={variableValues[field.key] || ""}
                      onChange={(e) =>
                        setVariableValues((prev) => ({
                          ...prev,
                          [field.key]: e.target.value,
                        }))
                      }
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-navy focus:border-accent focus:outline-none"
                    />
                  </div>
                ))}
              </div>
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="mt-4 flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent/90 disabled:opacity-50"
              >
                {isGenerating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ArrowRight className="h-4 w-4" />
                )}
                Generate Document
              </button>
            </div>
          )}
        </div>
      )}

      {/* Path B: Free-form Description */}
      {selectedPath === "B" && (
        <div className="space-y-4">
          <button
            onClick={() => setSelectedPath(null)}
            className="text-sm text-accent hover:underline"
          >
            &larr; Back to path selection
          </button>

          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="mb-2 text-sm font-semibold text-navy">
              Describe the Document You Need
            </h3>
            <p className="mb-4 text-xs text-gray-500">
              Describe in plain English what kind of legal document you need. Include parties, purpose, and any specific terms. The AI will draft the complete document with assumption markers.
            </p>
            <textarea
              value={description}
              onChange={(e) => { setDescription(e.target.value); setDescriptionError(""); }}
              placeholder='Example: "I need a non-disclosure agreement between Tata Motors Ltd and a prospective vendor. The NDA should be mutual, valid for 3 years, with jurisdiction in Mumbai courts."'
              rows={6}
              className={`w-full resize-y rounded-lg border px-3 py-2 text-sm text-navy placeholder-gray-400 focus:outline-none ${descriptionError ? "border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-500" : "border-gray-300 focus:border-accent"}`}
            />
            {descriptionError && (
              <p className="mt-1 text-xs text-red-600">{descriptionError}</p>
            )}
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !description.trim()}
              className="mt-4 flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent/90 disabled:opacity-50"
            >
              {isGenerating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowRight className="h-4 w-4" />
              )}
              Generate Document
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function GeneratePage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
        </div>
      }
    >
      <GenerateContent />
    </Suspense>
  );
}
