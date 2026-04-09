"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2, Wand2, ArrowLeft, SearchCheck, Pencil, Save } from "lucide-react";
import { DEFAULT_CATEGORIES } from "@/lib/types";
import ExtractionPanel from "@/components/extraction-panel";
import RiskSummary from "@/components/risk-summary";
import ChatPanel from "@/components/chat-panel";
import InlineEditor from "@/components/inline-editor";
import RenameModal from "@/components/rename-modal";
import { Document } from "@/lib/types";
import { cleanDisplayName } from "@/lib/clean-name";

export default function ReviewDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [doc, setDoc] = useState<Document | null>(null);
  const [loading, setLoading] = useState(true);
  const [analysing, setAnalysing] = useState(false);
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [showSaveTemplate, setShowSaveTemplate] = useState(false);
  const [saveTitle, setSaveTitle] = useState("");
  const [saveCategory, setSaveCategory] = useState("Other");
  const [isSavingTemplate, setIsSavingTemplate] = useState(false);

  const loadDocument = useCallback(async () => {
    try {
      const res = await fetch(`/api/documents`);
      if (res.ok) {
        const data = await res.json();
        const found = (data.documents as Document[]).find((d) => d.id === id);
        if (found) setDoc(found);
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

  const runAnalysis = async () => {
    if (!doc) return;
    setAnalysing(true);
    try {
      const res = await fetch("/api/analyse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId: doc.id }),
      });
      if (res.ok) {
        const data = await res.json();
        setDoc((prev) =>
          prev
            ? { ...prev, riskLevel: data.riskLevel, riskFlags: data.riskFlags }
            : prev
        );
      }
    } catch {
      // ignore
    } finally {
      setAnalysing(false);
    }
  };

  const handleRename = async (newName: string) => {
    if (!doc) return;
    try {
      const res = await fetch("/api/rename", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId: doc.id, newName }),
      });
      if (res.ok) {
        setDoc((prev) => prev ? { ...prev, fileName: newName } : prev);
        setShowRenameModal(false);
      }
    } catch {
      // ignore
    }
  };

  const handleTextUpdate = (newText: string) => {
    setDoc((prev) => (prev ? { ...prev, currentText: newText } : prev));
  };

  const handleSaveAsTemplate = async () => {
    if (!doc || !saveTitle.trim()) return;
    setIsSavingTemplate(true);
    try {
      const blob = new Blob([doc.currentText], { type: "text/plain" });
      const file = new File([blob], `${saveTitle}.docx`, {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      });
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", saveTitle);
      formData.append("category", saveCategory);
      formData.append("jurisdiction", "India");
      const res = await fetch("/api/templates-upload", { method: "POST", body: formData });
      if (res.ok) {
        setShowSaveTemplate(false);
        setSaveTitle("");
        setSaveCategory("Other");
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

  const handleGenerateOurVersion = () => {
    if (!doc) return;
    const context = {
      documentType: doc.documentType,
      parties: doc.parties,
      jurisdiction: doc.jurisdiction,
      governingLaw: doc.governingLaw,
      effectiveDate: doc.effectiveDate,
    };
    const encoded = encodeURIComponent(JSON.stringify(context));
    router.push(`/generate?bridge=review&context=${encoded}`);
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
        <p className="text-lg font-semibold text-navy dark:text-zinc-100">Document not found</p>
        <p className="mt-1 text-sm text-slate-400 dark:text-zinc-500">This document may have been deleted or the link is invalid.</p>
        <button
          onClick={() => router.push("/review")}
          className="mt-4 flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent/90"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Review
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.push("/review")}
          className="rounded-lg p-2 text-slate-400 dark:text-zinc-500 hover:bg-stone-100 dark:hover:bg-zinc-800 hover:text-navy dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex-1">
          <div className="group/title flex items-center gap-2">
            <h1 className="text-xl font-bold text-navy dark:text-zinc-100">{cleanDisplayName(doc.fileName)}</h1>
            <button
              onClick={() => setShowRenameModal(true)}
              className="rounded p-1 text-transparent transition-colors group-hover/title:text-slate-400 dark:group-hover/title:text-zinc-500 group-hover/title:hover:text-navy dark:group-hover/title:hover:text-zinc-100"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="text-sm text-slate-500 dark:text-zinc-400">{cleanDisplayName(doc.documentType)}</p>
        </div>
      </div>

      <ExtractionPanel
        documentType={doc.documentType}
        parties={doc.parties}
        jurisdiction={doc.jurisdiction}
        governingLaw={doc.governingLaw}
        effectiveDate={doc.effectiveDate}
        summary={doc.summary}
      />

      <RiskSummary
        riskLevel={doc.riskLevel}
        riskFlags={doc.riskFlags}
        isLoading={analysing}
        onAnalyse={runAnalysis}
      />

      {/* Inline Editor — always visible */}
      <InlineEditor
        documentId={doc.id}
        documentName={doc.fileName}
        originalText={doc.originalText}
        currentText={doc.currentText}
        onTextUpdate={handleTextUpdate}
      />

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleGenerateOurVersion}
          className="flex items-center gap-2 rounded-lg border border-accent px-5 py-2.5 text-sm font-medium text-accent transition-colors hover:bg-accent/5"
        >
          <Wand2 className="h-4 w-4" />
          Generate Our Version
        </button>
        <button
          onClick={() => setShowSaveTemplate(!showSaveTemplate)}
          className="flex items-center gap-2 rounded-lg border border-stone-300 dark:border-zinc-700 px-5 py-2.5 text-sm font-medium text-slate-600 dark:text-zinc-300 transition-colors hover:bg-stone-50 dark:hover:bg-zinc-800/60"
        >
          <Save className="h-4 w-4" />
          Save as Template
        </button>
      </div>

      {/* Save as Template Form */}
      {showSaveTemplate && (
        <div className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-sm">
          <h3 className="mb-3 text-sm font-semibold text-navy dark:text-zinc-100">Save as Template</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-zinc-300">Template Name</label>
              <input
                type="text"
                value={saveTitle}
                onChange={(e) => setSaveTitle(e.target.value)}
                placeholder="e.g., Standard NDA"
                className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 px-3 py-2 text-sm text-navy dark:text-zinc-100 focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-zinc-300">Category</label>
              <select
                value={saveCategory}
                onChange={(e) => setSaveCategory(e.target.value)}
                className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 px-3 py-2 text-sm text-navy dark:text-zinc-100 focus:border-accent focus:outline-none"
              >
                {DEFAULT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <button
              onClick={handleSaveAsTemplate}
              disabled={isSavingTemplate || !saveTitle.trim()}
              className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent/90 disabled:opacity-50"
            >
              {isSavingTemplate ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save
            </button>
            <button
              onClick={() => setShowSaveTemplate(false)}
              className="rounded-lg bg-stone-200 dark:bg-zinc-700 px-4 py-2 text-sm text-slate-600 dark:text-zinc-300 hover:bg-stone-300 dark:hover:bg-zinc-700"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Chat Panel */}
      <ChatPanel documentId={doc.id} documentName={doc.fileName} documentType={doc.documentType} />

      {/* Bridge 2: Analyse generated/edited document */}
      {doc.originalText !== doc.currentText && (
        <button
          onClick={runAnalysis}
          className="flex items-center gap-2 rounded-lg border border-stone-300 dark:border-zinc-700 px-4 py-2 text-sm text-slate-600 dark:text-zinc-300 hover:bg-stone-50 dark:hover:bg-zinc-800/60"
        >
          <SearchCheck className="h-4 w-4" />
          Analyse This Document
        </button>
      )}

      <RenameModal
        isOpen={showRenameModal}
        currentName={doc.fileName}
        onSave={handleRename}
        onClose={() => setShowRenameModal(false)}
      />
    </div>
  );
}
