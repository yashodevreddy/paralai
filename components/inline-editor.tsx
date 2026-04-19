"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Loader2, Send, Download, RotateCcw, Check, X, FileText } from "lucide-react";
import CompareView from "./compare-view";
import { markdownToHtml } from "@/lib/markdown-render";

interface ChangeBlock {
  id: number;
  clause: string;
  description: string;
  accepted: boolean | null;
}

interface InlineEditorProps {
  documentId: string;
  documentName?: string;
  originalText: string;
  currentText: string;
  onTextUpdate: (newText: string) => void;
}

function htmlToPlainText(element: HTMLElement): string {
  const lines: string[] = [];

  function walk(node: Node) {
    if (node.nodeType === Node.TEXT_NODE) {
      lines.push(node.textContent || "");
      return;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return;

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    if (["h1", "h2", "h3", "p", "div", "hr"].includes(tag)) {
      if (lines.length > 0 && lines[lines.length - 1] !== "\n") {
        lines.push("\n");
      }
      if (tag === "hr") {
        lines.push("---\n");
        return;
      }
      if (tag === "div" && el.classList.contains("h-3")) {
        lines.push("\n");
        return;
      }
    }

    for (const child of Array.from(node.childNodes)) {
      walk(child);
    }

    if (["h1", "h2", "h3", "p"].includes(tag)) {
      lines.push("\n");
    }
  }

  walk(element);

  return lines
    .join("")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

export default function InlineEditor({
  documentId,
  documentName,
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
  const [isExporting, setIsExporting] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);

  const renderHtml = useCallback(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = markdownToHtml(currentText);
      setHasUnsavedChanges(false);
    }
  }, [currentText]);

  useEffect(() => {
    renderHtml();
  }, [renderHtml]);

  const handleEditorInput = () => {
    setHasUnsavedChanges(true);
  };

  const saveEdits = () => {
    if (editorRef.current) {
      const plainText = htmlToPlainText(editorRef.current);
      onTextUpdate(plainText);
      setHasUnsavedChanges(false);
    }
  };

  const discardEdits = () => {
    renderHtml();
  };

  const submitInstructions = async () => {
    if (!instructions.trim() || isProcessing) return;

    if (hasUnsavedChanges) saveEdits();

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

      const blocks: ChangeBlock[] = [];
      if (data.changesSummary) {
        const lines = data.changesSummary
          .split("\n")
          .filter((l: string) => l.trim());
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
    setChangeBlocks((prev) => prev.map((b) => ({ ...b, accepted: true })));
    onTextUpdate(aiModifiedText);
    setShowCompare(false);
    setAiModifiedText("");
    setChangesSummary("");
  };

  const rejectAllChanges = () => {
    setChangeBlocks((prev) => prev.map((b) => ({ ...b, accepted: false })));
    setShowCompare(false);
    setAiModifiedText("");
    setChangesSummary("");
  };

  const handleExport = async (format: "docx" | "pdf") => {
    if (hasUnsavedChanges) saveEdits();
    setIsExporting(true);
    try {
      const res = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId, format }),
      });

      if (!res.ok) throw new Error("Export failed");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const baseName = (documentName || "document").replace(/\.[^.]+$/, "");
      a.download = format === "docx" ? `${baseName}.docx` : `${baseName}.pdf`;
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
      <div className="rounded-r-4 border border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-900 shadow-card p-4">
        <h3 className="mb-3 text-sm font-semibold text-ink-900 dark:text-ink-100">
          AI Edit Instructions
        </h3>
        <p className="mb-3 text-xs text-ink-500 dark:text-ink-400">
          Give all your editing instructions at once. The AI will process them in
          a single pass.
        </p>
        <textarea
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          placeholder='Example: "Change clause 1 to mutual NDA, remove clause 6 entirely, add 30-day notice period to clause 9"'
          rows={3}
          className="w-full resize-none rounded-lg border border-ink-300 dark:border-ink-700 bg-white dark:bg-ink-900 px-3 py-2 text-sm text-ink-900 dark:text-ink-100 placeholder-ink-400 dark:placeholder:text-ink-600 transition-colors focus:border-oxblood-700 focus:outline-none focus:ring-2 focus:ring-oxblood-700/20"
        />
        <div className="mt-2">
          <button
            onClick={submitInstructions}
            disabled={isProcessing || !instructions.trim()}
            className="btn-press flex items-center gap-2 rounded-lg bg-oxblood-700 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-oxblood-600 disabled:opacity-50"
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

      {/* Compare View — AI edit review */}
      {showCompare && aiModifiedText && (
        <>
          <CompareView originalText={currentText} currentText={aiModifiedText} />

          {changesSummary && (
            <div className="animate-in rounded-r-4 border border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-4 shadow-card">
              <h4 className="mb-2 text-sm font-semibold text-ink-900 dark:text-ink-100">
                Changes Made
              </h4>
              <div className="space-y-2">
                {changeBlocks.map((block) => (
                  <div
                    key={block.id}
                    className="flex items-center justify-between rounded-lg border border-ink-100 dark:border-ink-800 bg-ink-50 dark:bg-ink-800/50 p-3"
                  >
                    <p className="text-sm text-ink-700 dark:text-ink-200">{block.description}</p>
                    <div className="flex gap-1">
                      <button
                        onClick={() =>
                          setChangeBlocks((prev) =>
                            prev.map((b) =>
                              b.id === block.id
                                ? { ...b, accepted: true }
                                : b
                            )
                          )
                        }
                        aria-label="Accept change"
                        className={`btn-press rounded p-1.5 transition-colors ${
                          block.accepted === true
                            ? "bg-green-100 dark:bg-green-500/15 text-green-600 dark:text-green-400"
                            : "text-ink-400 dark:text-ink-500 hover:bg-green-50 dark:hover:bg-green-500/10 hover:text-green-600 dark:hover:text-green-400"
                        }`}
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() =>
                          setChangeBlocks((prev) =>
                            prev.map((b) =>
                              b.id === block.id
                                ? { ...b, accepted: false }
                                : b
                            )
                          )
                        }
                        aria-label="Reject change"
                        className={`btn-press rounded p-1.5 transition-colors ${
                          block.accepted === false
                            ? "bg-red-100 dark:bg-red-500/15 text-red-600 dark:text-red-400"
                            : "text-ink-400 dark:text-ink-500 hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400"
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
                  className="btn-press flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-700"
                >
                  <Check className="h-4 w-4" />
                  Accept All
                </button>
                <button
                  onClick={rejectAllChanges}
                  className="btn-press flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
                >
                  <X className="h-4 w-4" />
                  Reject All
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Compare View — original vs current */}
      {showCompare && !aiModifiedText && (
        <div className="space-y-3">
          <CompareView originalText={originalText} currentText={currentText} />
          <button
            onClick={() => setShowCompare(false)}
            className="flex items-center gap-2 text-sm font-medium text-oxblood-700 dark:text-oxblood-400 hover:underline"
          >
            <RotateCcw className="h-4 w-4" />
            Back to editor
          </button>
        </div>
      )}

      {/* Rich Text Editor */}
      {!showCompare && (
        <div className="overflow-hidden rounded-r-4 border border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-900 shadow-card">
          {/* Unsaved changes banner */}
          {hasUnsavedChanges && (
            <div className="flex items-center justify-between bg-oxblood-50 dark:bg-oxblood-500/10 border-b border-oxblood-200 dark:border-oxblood-500/30 px-4 py-2">
              <span className="text-xs font-medium text-oxblood-700 dark:text-oxblood-300">You have unsaved changes</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={saveEdits}
                  className="btn-press rounded-md bg-oxblood-600 px-3 py-1 text-xs font-medium text-white hover:bg-oxblood-700"
                >
                  Save
                </button>
                <button
                  onClick={discardEdits}
                  className="btn-press rounded-md px-3 py-1 text-xs font-medium text-oxblood-700 dark:text-oxblood-300 hover:bg-oxblood-100 dark:hover:bg-oxblood-500/15"
                >
                  Discard
                </button>
              </div>
            </div>
          )}

          {/* Toolbar */}
          <div className="flex items-center justify-between border-b border-ink-100 dark:border-ink-800 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-ink-400 dark:text-ink-500" />
              <h3 className="text-sm font-semibold text-ink-900 dark:text-ink-100">
                {documentName || "Document"}
              </h3>
            </div>
            <span className="text-xs text-ink-400 dark:text-ink-500">
              {countWords(currentText).toLocaleString()} words
            </span>
          </div>

          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={handleEditorInput}
            className="prose prose-sm dark:prose-invert max-w-none px-8 py-6 outline-none min-h-[400px] max-h-[600px] overflow-y-auto text-ink-800 dark:text-ink-100"
            style={{
              fontFamily: "'Times New Roman', 'Georgia', serif",
              fontSize: "14px",
              lineHeight: "1.7",
            }}
          />
        </div>
      )}

      {/* View Original vs Current */}
      {!showCompare && originalText !== currentText && (
        <button
          onClick={() => setShowCompare(true)}
          className="flex items-center gap-2 text-sm font-medium text-oxblood-700 dark:text-oxblood-400 hover:underline"
        >
          <RotateCcw className="h-4 w-4" />
          View all changes from original
        </button>
      )}

      {/* Export Buttons */}
      <div className="flex gap-3">
        <button
          onClick={() => handleExport("docx")}
          disabled={isExporting}
          className="btn-press flex items-center gap-2 rounded-lg bg-ink-900 dark:bg-ink-100 px-5 py-2.5 text-sm font-semibold text-white dark:text-ink-900 transition-all hover:bg-ink-900/90 dark:hover:bg-ink-200 disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          Export DOCX
        </button>
        <button
          onClick={() => handleExport("pdf")}
          disabled={isExporting}
          className="btn-press flex items-center gap-2 rounded-lg border-2 border-ink-900 dark:border-ink-100 px-5 py-2.5 text-sm font-semibold text-ink-900 dark:text-ink-100 transition-all hover:bg-ink-900/5 dark:hover:bg-ink-100/10 disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          Export PDF
        </button>
      </div>
    </div>
  );
}
