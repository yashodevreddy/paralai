"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Loader2,
  Wand2,
  ArrowLeft,
  Pencil,
  Save,
  MoreHorizontal,
  ShieldAlert,
  Shield,
  ShieldCheck,
  FileText,
  SearchCheck,
  MessageSquare,
} from "lucide-react";
import ExtractionPanel from "@/components/extraction-panel";
import RiskSummary from "@/components/risk-summary";
import ChatPanel from "@/components/chat-panel";
import InlineEditor from "@/components/inline-editor";
import RenameModal from "@/components/rename-modal";
import SaveTemplateModal from "@/components/save-template-modal";
import { Document } from "@/lib/types";
import { cleanDisplayName } from "@/lib/clean-name";

type Tab = "document" | "review" | "chat";

const riskChipConfig = {
  HIGH: {
    bg: "bg-red-100 dark:bg-red-500/15",
    text: "text-red-700 dark:text-red-300",
    icon: ShieldAlert,
    label: "High risk",
  },
  MEDIUM: {
    bg: "bg-oxblood-100 dark:bg-oxblood-500/15",
    text: "text-oxblood-700 dark:text-oxblood-300",
    icon: Shield,
    label: "Medium risk",
  },
  LOW: {
    bg: "bg-green-100 dark:bg-green-500/15",
    text: "text-green-700 dark:text-green-300",
    icon: ShieldCheck,
    label: "Low risk",
  },
};

export default function ReviewDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [doc, setDoc] = useState<Document | null>(null);
  const [loading, setLoading] = useState(true);
  const [analysing, setAnalysing] = useState(false);
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [showSaveTemplateModal, setShowSaveTemplateModal] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("document");
  const moreMenuRef = useRef<HTMLDivElement>(null);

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

  // Close More menu on outside click
  useEffect(() => {
    if (!showMoreMenu) return;
    const onClick = (e: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [showMoreMenu]);

  const runAnalysis = async () => {
    if (!doc) return;
    setAnalysing(true);
    // Jump to Review tab so the user sees results appear
    setActiveTab("review");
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
        setDoc((prev) => (prev ? { ...prev, fileName: newName } : prev));
        setShowRenameModal(false);
      }
    } catch {
      // ignore
    }
  };

  const handleTextUpdate = (newText: string) => {
    // Clear stale risk data — the prior analysis reflected the pre-edit text.
    // User can re-run analysis explicitly via the Re-analyse button.
    setDoc((prev) =>
      prev ? { ...prev, currentText: newText, riskLevel: "", riskFlags: [] } : prev,
    );
  };

  const handleSaveAsTemplate = async (title: string, category: string) => {
    if (!doc) return;
    try {
      const blob = new Blob([doc.currentText], { type: "text/plain" });
      const file = new File([blob], `${title}.docx`, {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      });
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", title);
      formData.append("category", category);
      formData.append("jurisdiction", "India");
      const res = await fetch("/api/templates-upload", { method: "POST", body: formData });
      if (res.ok) {
        setShowSaveTemplateModal(false);
        alert("Template saved successfully!");
      } else {
        const data = await res.json();
        alert(data.error || "Failed to save template");
      }
    } catch {
      alert("Failed to save template");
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
        <Loader2 className="h-8 w-8 animate-spin text-oxblood-700" />
      </div>
    );
  }

  if (!doc) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center text-center">
        <p className="text-lg font-semibold text-ink-900 dark:text-ink-100">Document not found</p>
        <p className="mt-1 text-sm text-ink-400 dark:text-ink-500">
          This document may have been deleted or the link is invalid.
        </p>
        <button
          onClick={() => router.push("/review")}
          className="mt-4 flex items-center gap-2 rounded-lg bg-oxblood-700 px-4 py-2 text-sm font-medium text-white hover:bg-oxblood-700/90"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Documents
        </button>
      </div>
    );
  }

  const riskKey = (doc.riskLevel || "") as "HIGH" | "MEDIUM" | "LOW" | "";
  const riskChip = riskKey && riskChipConfig[riskKey] ? riskChipConfig[riskKey] : null;
  const RiskIcon = riskChip?.icon;

  const tabs: { id: Tab; label: string; icon: typeof FileText; badge?: number }[] = [
    { id: "document", label: "Document", icon: FileText },
    { id: "review", label: "Review", icon: SearchCheck, badge: doc.riskFlags?.length || 0 },
    { id: "chat", label: "Chat", icon: MessageSquare },
  ];

  return (
    <div className="flex flex-col">
      {/* Sticky Header */}
      <div className="sticky top-0 z-20 -mx-6 -mt-6 lg:-mx-10 bg-ink-50/95 dark:bg-ink-950/95 backdrop-blur border-b border-ink-200 dark:border-ink-800">
        <div className="mx-auto max-w-6xl px-6 lg:px-10 pt-4 pb-2">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/review")}
              className="rounded-lg p-2 text-ink-400 dark:text-ink-500 hover:bg-ink-100 dark:hover:bg-ink-800 hover:text-ink-900 dark:hover:text-ink-100"
              aria-label="Back to Documents"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="min-w-0 flex-1">
              <div className="group/title flex items-center gap-2">
                <h1 className="truncate text-lg font-bold text-ink-900 dark:text-ink-100 sm:text-xl">
                  {cleanDisplayName(doc.fileName)}
                </h1>
                <button
                  onClick={() => setShowRenameModal(true)}
                  className="rounded p-1 text-ink-300 dark:text-ink-600 transition-colors group-hover/title:text-ink-400 dark:group-hover/title:text-ink-500 hover:!text-ink-900 dark:hover:!text-ink-100"
                  aria-label="Rename document"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="truncate text-xs text-ink-500 dark:text-ink-400">
                {cleanDisplayName(doc.documentType)}
              </p>
            </div>

            {/* Right-side actions */}
            <div className="flex items-center gap-2">
              {analysing ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-ink-100 dark:bg-ink-800 px-3 py-1.5 text-xs font-medium text-ink-600 dark:text-ink-300">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Analysing
                </span>
              ) : riskChip && RiskIcon ? (
                <button
                  onClick={() => setActiveTab("review")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors hover:brightness-95 ${riskChip.bg} ${riskChip.text}`}
                >
                  <RiskIcon className="h-3.5 w-3.5" />
                  {riskChip.label}
                </button>
              ) : (
                <button
                  onClick={runAnalysis}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-ink-300 dark:border-ink-700 px-3 py-1.5 text-xs font-medium text-ink-600 dark:text-ink-300 hover:bg-ink-100 dark:hover:bg-ink-800"
                >
                  <SearchCheck className="h-3.5 w-3.5" />
                  Analyse risks
                </button>
              )}

              {/* More menu */}
              <div ref={moreMenuRef} className="relative">
                <button
                  onClick={() => setShowMoreMenu((v) => !v)}
                  className="rounded-lg p-2 text-ink-500 dark:text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800 hover:text-ink-900 dark:hover:text-ink-100"
                  aria-label="More actions"
                >
                  <MoreHorizontal className="h-5 w-5" />
                </button>
                {showMoreMenu && (
                  <div className="absolute right-0 top-full mt-1 w-56 overflow-hidden rounded-lg border border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-900 shadow-lg">
                    {!riskChip && !analysing && (
                      <button
                        onClick={() => {
                          setShowMoreMenu(false);
                          runAnalysis();
                        }}
                        className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm text-ink-700 dark:text-ink-200 hover:bg-ink-50 dark:hover:bg-ink-800 sm:hidden"
                      >
                        <SearchCheck className="h-4 w-4 text-ink-400 dark:text-ink-500" />
                        Analyse risks
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setShowMoreMenu(false);
                        setShowSaveTemplateModal(true);
                      }}
                      className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm text-ink-700 dark:text-ink-200 hover:bg-ink-50 dark:hover:bg-ink-800"
                    >
                      <Save className="h-4 w-4 text-ink-400 dark:text-ink-500" />
                      Save as template
                    </button>
                    {doc.filePath && (
                      <button
                        onClick={() => {
                          setShowMoreMenu(false);
                          handleGenerateOurVersion();
                        }}
                        className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm text-ink-700 dark:text-ink-200 hover:bg-ink-50 dark:hover:bg-ink-800"
                      >
                        <Wand2 className="h-4 w-4 text-ink-400 dark:text-ink-500" />
                        Generate our version
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-3 flex gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex items-center gap-2 rounded-t-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "text-oxblood-700 dark:text-oxblood-400"
                      : "text-ink-500 dark:text-ink-400 hover:text-ink-900 dark:hover:text-ink-100"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                  {tab.id === "review" && tab.badge !== undefined && tab.badge > 0 && (
                    <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-oxblood-700/15 dark:bg-oxblood-500/20 px-1 text-[10px] font-semibold text-oxblood-700 dark:text-oxblood-400">
                      {tab.badge}
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-oxblood-700 dark:bg-oxblood-400" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tab content */}
      <div className="pt-6">
        {activeTab === "document" && (
          <InlineEditor
            documentId={doc.id}
            documentName={doc.fileName}
            originalText={doc.originalText}
            currentText={doc.currentText}
            onTextUpdate={handleTextUpdate}
          />
        )}

        {activeTab === "review" && (
          <div className="space-y-6">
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
          </div>
        )}

        {activeTab === "chat" && (
          <div className="h-[70vh] min-h-[500px]">
            <ChatPanel
              documentId={doc.id}
              documentName={doc.fileName}
              documentType={doc.documentType}
              fillParent
            />
          </div>
        )}
      </div>

      <RenameModal
        isOpen={showRenameModal}
        currentName={doc.fileName}
        onSave={handleRename}
        onClose={() => setShowRenameModal(false)}
      />

      <SaveTemplateModal
        isOpen={showSaveTemplateModal}
        defaultTitle={cleanDisplayName(doc.fileName)}
        defaultCategory={doc.documentType || "Other"}
        onSave={handleSaveAsTemplate}
        onClose={() => setShowSaveTemplateModal(false)}
      />
    </div>
  );
}
