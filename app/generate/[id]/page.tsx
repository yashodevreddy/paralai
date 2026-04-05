"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Loader2, ArrowLeft, SearchCheck, Save, Pencil, Check, X } from "lucide-react";
import InlineEditor from "@/components/inline-editor";
import AssumptionsPanel from "@/components/assumptions-panel";
import { Document } from "@/lib/types";
import { parseAssumptionsAndRequired, Assumption, RequiredInfo } from "@/lib/parse-assumptions";

function cleanDisplayName(name: string): string {
  const clean = name
    .replace(/^\d{10,}-/, "").replace(/\*\*/g, "").replace(/\*/g, "")
    .replace(/\|/g, "").replace(/^#+\s*/gm, "").replace(/`/g, "")
    .replace(/---/g, "").replace(/\.[^.]+$/, "").replace(/\s{2,}/g, " ").trim();
  return clean || name;
}

function GenerateDetailContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = params.id as string;
  const generationPath = searchParams.get("path");

  const [doc, setDoc] = useState<Document | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSavingTemplate, setIsSavingTemplate] = useState(false);
  const [saveTitle, setSaveTitle] = useState("");
  const [saveCategory, setSaveCategory] = useState("Other");
  const [showSaveForm, setShowSaveForm] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState("");
  const [assumptions, setAssumptions] = useState<Assumption[]>([]);
  const [requiredInfo, setRequiredInfo] = useState<RequiredInfo[]>([]);

  const loadDocument = useCallback(async () => {
    try {
      const res = await fetch("/api/documents");
      if (res.ok) {
        const data = await res.json();
        const found = (data.documents as Document[]).find((d) => d.id === id);
        if (found) {
          // Parse assumptions and required info from the text
          const parsed = parseAssumptionsAndRequired(found.originalText);
          setAssumptions(parsed.assumptions);
          setRequiredInfo(parsed.requiredInfo);
          setDoc(found);
        }
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDocument();
  }, [loadDocument]);

  const handleRename = async () => {
    if (!doc || !renameValue.trim()) return;
    try {
      const res = await fetch("/api/rename", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId: doc.id, newName: renameValue.trim() }),
      });
      if (res.ok) {
        setDoc((prev) => prev ? { ...prev, fileName: renameValue.trim() } : prev);
        setIsRenaming(false);
      }
    } catch {
      // ignore
    }
  };

  const handleTextUpdate = (newText: string) => {
    setDoc((prev) => (prev ? { ...prev, currentText: newText } : prev));
  };

  const handleAnalyse = () => {
    if (!doc) return;
    router.push(`/review/${doc.id}`);
  };

  const handleSaveAsTemplate = async () => {
    if (!doc || !saveTitle.trim()) return;
    setIsSavingTemplate(true);

    try {
      // Create a file blob from the current text
      const blob = new Blob([doc.currentText], { type: "text/plain" });
      const file = new File([blob], `${saveTitle}.docx`, {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      });

      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", saveTitle);
      formData.append("category", saveCategory);
      formData.append("jurisdiction", "India");

      const res = await fetch("/api/templates-upload", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        setShowSaveForm(false);
        alert("Template saved successfully!");
      } else {
        const data = await res.json();
        alert(data.error || "Failed to save template");
      }
    } catch {
      alert("Failed to save template");
    } finally {
      setIsSavingTemplate(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  if (!doc) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center text-center">
        <p className="text-lg font-semibold text-navy">Document not found</p>
        <p className="mt-1 text-sm text-gray-400">This document may have been deleted or the link is invalid.</p>
        <button
          onClick={() => router.push("/generate")}
          className="mt-4 flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent/90"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Generate
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.push("/generate")}
          className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-navy"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex-1">
          {isRenaming ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleRename()}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-lg font-bold text-navy focus:border-accent focus:outline-none"
                autoFocus
              />
              <button onClick={handleRename} className="rounded p-1 text-green-600 hover:bg-green-50">
                <Check className="h-4 w-4" />
              </button>
              <button onClick={() => setIsRenaming(false)} className="rounded p-1 text-gray-400 hover:bg-gray-100">
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-navy">{cleanDisplayName(doc.fileName)}</h1>
              <button
                onClick={() => { setRenameValue(doc.fileName); setIsRenaming(true); }}
                className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-navy"
              >
                <Pencil className="h-4 w-4" />
              </button>
            </div>
          )}
          <p className="text-sm text-gray-500">
            {doc.documentType} — Path {generationPath}
          </p>
        </div>
      </div>

      {/* Two-column layout: editor left, assumptions right */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {/* Inline Editor */}
          <InlineEditor
            documentId={doc.id}
            documentName={doc.fileName}
            originalText={doc.originalText}
            currentText={doc.currentText}
            onTextUpdate={handleTextUpdate}
          />

          {/* Bridge 2: Analyse */}
          <button
            onClick={handleAnalyse}
            className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
          >
            <SearchCheck className="h-4 w-4" />
            Analyse This Document
          </button>
        </div>

        {/* Right sidebar: Assumptions & Required Info */}
        {(assumptions.length > 0 || requiredInfo.length > 0) && (
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <AssumptionsPanel
                assumptions={assumptions}
                requiredInfo={requiredInfo}
                onAssumptionsChange={setAssumptions}
                onRequiredChange={setRequiredInfo}
              />
            </div>
          </div>
        )}
      </div>

      {/* Path B: Save as Template */}
      {generationPath === "B" && (
        <>
          {!showSaveForm ? (
            <button
              onClick={() => setShowSaveForm(true)}
              className="flex items-center gap-2 rounded-lg border border-accent px-4 py-2 text-sm font-medium text-accent hover:bg-accent/5"
            >
              <Save className="h-4 w-4" />
              Save as Template
            </button>
          ) : (
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <h3 className="mb-3 text-sm font-semibold text-navy">
                Save as Template
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-600">
                    Template Name
                  </label>
                  <input
                    type="text"
                    value={saveTitle}
                    onChange={(e) => setSaveTitle(e.target.value)}
                    placeholder="e.g., Standard NDA"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-navy focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-600">
                    Category
                  </label>
                  <select
                    value={saveCategory}
                    onChange={(e) => setSaveCategory(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-navy focus:border-accent focus:outline-none"
                  >
                    <option value="NDA">NDA</option>
                    <option value="Employment Agreement">Employment Agreement</option>
                    <option value="Shareholder Agreement">Shareholder Agreement</option>
                    <option value="Service Agreement">Service Agreement</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={handleSaveAsTemplate}
                  disabled={isSavingTemplate || !saveTitle.trim()}
                  className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent/90 disabled:opacity-50"
                >
                  {isSavingTemplate ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Save
                </button>
                <button
                  onClick={() => setShowSaveForm(false)}
                  className="rounded-lg bg-gray-200 px-4 py-2 text-sm text-gray-600 hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function GenerateDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
        </div>
      }
    >
      <GenerateDetailContent />
    </Suspense>
  );
}
