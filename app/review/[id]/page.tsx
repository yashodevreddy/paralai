"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2, Edit3, Wand2, ArrowLeft, SearchCheck, Pencil, Check, X } from "lucide-react";
import ExtractionPanel from "@/components/extraction-panel";
import RiskSummary from "@/components/risk-summary";
import ChatPanel from "@/components/chat-panel";
import InlineEditor from "@/components/inline-editor";
import { Document } from "@/lib/types";

function cleanDisplayName(name: string): string {
  const clean = name
    .replace(/^\d{10,}-/, "").replace(/\*\*/g, "").replace(/\*/g, "")
    .replace(/\|/g, "").replace(/^#+\s*/gm, "").replace(/`/g, "")
    .replace(/---/g, "").replace(/\.[^.]+$/, "").replace(/\s{2,}/g, " ").trim();
  return clean || name;
}

export default function ReviewDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [doc, setDoc] = useState<Document | null>(null);
  const [loading, setLoading] = useState(true);
  const [analysing, setAnalysing] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [focusPrompt, setFocusPrompt] = useState("");
  const [showFocusInput, setShowFocusInput] = useState(true);
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState("");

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
        <p className="text-lg font-semibold text-navy">Document not found</p>
        <p className="mt-1 text-sm text-gray-400">This document may have been deleted or the link is invalid.</p>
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
          <p className="text-sm text-gray-500">{doc.documentType}</p>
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

      {/* Focus Prompt */}
      {showFocusInput && doc.riskLevel && (
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="mb-2 text-sm text-gray-500">
            Optional: Focus the AI on a specific area
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={focusPrompt}
              onChange={(e) => setFocusPrompt(e.target.value)}
              placeholder='e.g., "check the liability cap"'
              className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-navy placeholder-gray-400 focus:border-accent focus:outline-none"
            />
            <button
              onClick={() => setShowFocusInput(false)}
              className="rounded-lg bg-gray-200 px-3 py-2 text-sm text-gray-600 hover:bg-gray-300"
            >
              Skip
            </button>
          </div>
        </div>
      )}

      {/* Document Preview (before analysis / before editor is opened) */}
      {!showEditor && !doc.riskLevel && doc.currentText && (
        <div className="rounded-xl border border-gray-200 bg-white">
          <div className="border-b border-gray-100 px-4 py-2.5">
            <h3 className="text-sm font-semibold text-navy">Document Preview</h3>
          </div>
          <div className="max-h-[500px] overflow-y-auto px-8 py-6 text-sm text-gray-800 whitespace-pre-wrap" style={{ fontFamily: "'Times New Roman', 'Georgia', serif", lineHeight: "1.7" }}>
            {doc.currentText}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      {!showEditor && (
        <div className="flex gap-3">
          <button
            onClick={() => setShowEditor(true)}
            className="flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent/90"
          >
            <Edit3 className="h-4 w-4" />
            Edit Document
          </button>
          <button
            onClick={handleGenerateOurVersion}
            className="flex items-center gap-2 rounded-lg border border-accent px-5 py-2.5 text-sm font-medium text-accent transition-colors hover:bg-accent/5"
          >
            <Wand2 className="h-4 w-4" />
            Generate Our Version
          </button>
        </div>
      )}

      {/* Chat Panel */}
      <ChatPanel documentId={doc.id} documentName={doc.fileName} documentType={doc.documentType} />

      {/* Inline Editor */}
      {showEditor && (
        <InlineEditor
          documentId={doc.id}
          documentName={doc.fileName}
          originalText={doc.originalText}
          currentText={doc.currentText}
          onTextUpdate={handleTextUpdate}
        />
      )}

      {/* Bridge 2: Analyse generated/edited document */}
      {doc.originalText !== doc.currentText && (
        <button
          onClick={runAnalysis}
          className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
        >
          <SearchCheck className="h-4 w-4" />
          Analyse This Document
        </button>
      )}
    </div>
  );
}
