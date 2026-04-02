"use client";

import { useState } from "react";
import { Loader2, Send, Download, RotateCcw, Check, X } from "lucide-react";
import CompareView from "./compare-view";

interface ChangeBlock {
  id: number;
  clause: string;
  description: string;
  accepted: boolean | null;
}

interface InlineEditorProps {
  documentId: string;
  originalText: string;
  currentText: string;
  onTextUpdate: (newText: string) => void;
}

export default function InlineEditor({
  documentId,
  originalText,
  currentText,
  onTextUpdate,
}: InlineEditorProps) {
  const [instructions, setInstructions] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiModifiedText, setAiModifiedText] = useState("");
  const [changesSummary, setChangesSummary] = useState("");
  const [changeBlocks, setChangeBlocks] = useState<ChangeBlock[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [manualText, setManualText] = useState(currentText);
  const [isEditing, setIsEditing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const submitInstructions = async () => {
    if (!instructions.trim() || isProcessing) return;

    setIsProcessing(true);
    try {
      const res = await fetch("/api/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId, instructions }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Edit failed");
      }

      const data = await res.json();
      setAiModifiedText(data.modifiedText);
      setChangesSummary(data.changesSummary);

      // Parse change blocks from summary
      const blocks: ChangeBlock[] = [];
      if (data.changesSummary) {
        const lines = data.changesSummary.split("\n").filter((l: string) => l.trim());
        lines.forEach((line: string, i: number) => {
          blocks.push({
            id: i,
            clause: line.split(":")[0]?.trim() || `Change ${i + 1}`,
            description: line,
            accepted: null,
          });
        });
      }
      if (blocks.length === 0) {
        blocks.push({
          id: 0,
          clause: "All changes",
          description: "Accept all AI modifications",
          accepted: null,
        });
      }

      setChangeBlocks(blocks);
      setShowCompare(true);
      setInstructions("");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Edit failed");
    } finally {
      setIsProcessing(false);
    }
  };

  const acceptAllChanges = () => {
    setChangeBlocks((prev) =>
      prev.map((b) => ({ ...b, accepted: true }))
    );
    onTextUpdate(aiModifiedText);
    setManualText(aiModifiedText);
    setShowCompare(false);
    setAiModifiedText("");
    setChangesSummary("");
  };

  const rejectAllChanges = () => {
    setChangeBlocks((prev) =>
      prev.map((b) => ({ ...b, accepted: false }))
    );
    // Revert currentText stays as is (unchanged)
    setShowCompare(false);
    setAiModifiedText("");
    setChangesSummary("");
  };

  const saveManualEdits = () => {
    onTextUpdate(manualText);
    setIsEditing(false);
  };

  const handleExport = async (format: "docx" | "pdf") => {
    setIsExporting(true);
    try {
      const res = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId, format }),
      });

      if (!res.ok) {
        throw new Error("Export failed");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = format === "docx" ? "document.docx" : "document.txt";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Export failed");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* AI Instructions Input */}
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <h3 className="mb-3 text-sm font-semibold text-navy">
          AI Edit Instructions
        </h3>
        <p className="mb-3 text-xs text-gray-500">
          Give all your editing instructions at once. The AI will process them in a single pass.
        </p>
        <textarea
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          placeholder='Example: "Change clause 1 to mutual NDA, remove clause 6 entirely, add 30-day notice period to clause 9"'
          rows={3}
          className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm text-navy placeholder-gray-400 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
        />
        <div className="mt-2 flex items-center justify-between">
          <button
            onClick={submitInstructions}
            disabled={isProcessing || !instructions.trim()}
            className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent/90 disabled:opacity-50"
          >
            {isProcessing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            Process Instructions
          </button>
        </div>
      </div>

      {/* Compare View after AI edit */}
      {showCompare && aiModifiedText && (
        <>
          <CompareView originalText={currentText} currentText={aiModifiedText} />

          {/* Changes Summary */}
          {changesSummary && (
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <h4 className="mb-2 text-sm font-semibold text-navy">Changes Made</h4>
              <div className="space-y-2">
                {changeBlocks.map((block) => (
                  <div
                    key={block.id}
                    className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 p-3"
                  >
                    <p className="text-sm text-gray-700">{block.description}</p>
                    <div className="flex gap-1">
                      <button
                        onClick={() =>
                          setChangeBlocks((prev) =>
                            prev.map((b) =>
                              b.id === block.id ? { ...b, accepted: true } : b
                            )
                          )
                        }
                        className={`rounded p-1 ${
                          block.accepted === true
                            ? "bg-green-100 text-green-600"
                            : "text-gray-400 hover:bg-green-50 hover:text-green-600"
                        }`}
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() =>
                          setChangeBlocks((prev) =>
                            prev.map((b) =>
                              b.id === block.id ? { ...b, accepted: false } : b
                            )
                          )
                        }
                        className={`rounded p-1 ${
                          block.accepted === false
                            ? "bg-red-100 text-red-600"
                            : "text-gray-400 hover:bg-red-50 hover:text-red-600"
                        }`}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex gap-2">
                <button
                  onClick={acceptAllChanges}
                  className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
                >
                  <Check className="h-4 w-4" />
                  Accept All
                </button>
                <button
                  onClick={rejectAllChanges}
                  className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                >
                  <X className="h-4 w-4" />
                  Reject All
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Manual Edit Area */}
      {!showCompare && (
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-navy">Document Text</h3>
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <button
                    onClick={saveManualEdits}
                    className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700"
                  >
                    Save Edits
                  </button>
                  <button
                    onClick={() => {
                      setManualText(currentText);
                      setIsEditing(false);
                    }}
                    className="rounded-lg bg-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="rounded-lg bg-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-300"
                >
                  Edit Manually
                </button>
              )}
            </div>
          </div>
          {isEditing ? (
            <textarea
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              rows={20}
              className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2 font-mono text-sm text-navy focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
          ) : (
            <div className="max-h-96 overflow-y-auto rounded-lg bg-gray-50 p-4">
              <pre className="whitespace-pre-wrap font-mono text-sm text-gray-700">
                {currentText}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* View Original vs Current */}
      {!showCompare && originalText !== currentText && (
        <div>
          <button
            onClick={() => setShowCompare(true)}
            className="flex items-center gap-2 text-sm text-accent hover:underline"
          >
            <RotateCcw className="h-4 w-4" />
            View all changes from original
          </button>
        </div>
      )}

      {/* Export Buttons */}
      <div className="flex gap-3">
        <button
          onClick={() => handleExport("docx")}
          disabled={isExporting}
          className="flex items-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-navy/90 disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          Export DOCX
        </button>
        <button
          onClick={() => handleExport("pdf")}
          disabled={isExporting}
          className="flex items-center gap-2 rounded-lg border border-navy px-4 py-2.5 text-sm font-medium text-navy transition-colors hover:bg-navy/5 disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          Export PDF
        </button>
      </div>
    </div>
  );
}
