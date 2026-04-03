"use client";

import { useState, useRef, useCallback, useEffect } from "react";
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
  documentName?: string;
  originalText: string;
  currentText: string;
  onTextUpdate: (newText: string) => void;
}

function markdownToHtml(text: string): string {
  return text
    .split("\n")
    .map((line) => {
      const trimmed = line.trim();

      // Horizontal rules
      if (/^-{3,}$/.test(trimmed) || /^\*{3,}$/.test(trimmed)) {
        return '<hr class="my-3 border-gray-200" />';
      }

      // Empty lines
      if (!trimmed) {
        return '<div class="h-3"></div>';
      }

      // Markdown headings
      if (trimmed.startsWith("### ")) {
        const content = processInlineBold(trimmed.slice(4));
        return `<h3 class="text-base font-bold text-navy mt-4 mb-1">${content}</h3>`;
      }
      if (trimmed.startsWith("## ")) {
        const content = processInlineBold(trimmed.slice(3));
        return `<h2 class="text-lg font-bold text-navy mt-5 mb-2">${content}</h2>`;
      }
      if (trimmed.startsWith("# ")) {
        const content = processInlineBold(trimmed.slice(2));
        return `<h1 class="text-xl font-bold text-navy mt-5 mb-2 text-center">${content}</h1>`;
      }

      // ALL CAPS headings
      if (
        trimmed.length >= 4 &&
        trimmed === trimmed.toUpperCase() &&
        /[A-Z]{4}/.test(trimmed)
      ) {
        return `<h2 class="text-base font-bold text-navy mt-5 mb-2">${trimmed}</h2>`;
      }

      // Numbered clause headings like "1. PURPOSE"
      if (/^\d+\.\s+[A-Z]/.test(trimmed) && trimmed.length < 80) {
        const content = processInlineBold(trimmed);
        return `<h3 class="text-base font-bold text-navy mt-4 mb-1">${content}</h3>`;
      }

      // Sub-clauses
      if (/^[a-z]\.\s/.test(trimmed) || /^\([a-z]+\)\s/.test(trimmed) || /^\([ivx]+\)\s/.test(trimmed)) {
        const content = processInlineBold(trimmed);
        return `<p class="pl-8 my-0.5 text-gray-800 leading-relaxed">${content}</p>`;
      }

      // Regular paragraph with inline bold
      const content = processInlineBold(trimmed);
      return `<p class="my-0.5 text-gray-800 leading-relaxed">${content}</p>`;
    })
    .join("\n");
}

function processInlineBold(text: string): string {
  // Escape HTML entities
  let safe = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Convert **bold** to <strong>
  safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold">$1</strong>');

  // Highlight [ASSUMED: ...] markers
  safe = safe.replace(
    /\[ASSUMED:\s*([^\]]+)\]/g,
    '<span class="bg-amber-100 text-amber-800 px-1 rounded text-xs font-mono">[ASSUMED: $1]</span>'
  );

  // Highlight [REQUIRED: ...] markers
  safe = safe.replace(
    /\[REQUIRED:\s*([^\]]+)\]/g,
    '<span class="bg-blue-100 text-blue-800 px-1 rounded text-xs font-mono">[REQUIRED: $1]</span>'
  );

  return safe;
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

    // Block elements get newlines
    if (["h1", "h2", "h3", "p", "div", "hr"].includes(tag)) {
      if (lines.length > 0 && lines[lines.length - 1] !== "\n") {
        lines.push("\n");
      }
      if (tag === "hr") {
        lines.push("---\n");
        return;
      }
      // Empty spacer divs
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

  // Render HTML when currentText changes externally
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

    // Save any pending edits first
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
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <h3 className="mb-3 text-sm font-semibold text-navy">
          AI Edit Instructions
        </h3>
        <p className="mb-3 text-xs text-gray-500">
          Give all your editing instructions at once. The AI will process them in
          a single pass.
        </p>
        <textarea
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          placeholder='Example: "Change clause 1 to mutual NDA, remove clause 6 entirely, add 30-day notice period to clause 9"'
          rows={3}
          className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm text-navy placeholder-gray-400 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
        />
        <div className="mt-2">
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

          {changesSummary && (
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <h4 className="mb-2 text-sm font-semibold text-navy">
                Changes Made
              </h4>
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
                              b.id === block.id
                                ? { ...b, accepted: true }
                                : b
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
                              b.id === block.id
                                ? { ...b, accepted: false }
                                : b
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

      {/* Rich Text Editor */}
      {!showCompare && (
        <div className="rounded-xl border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-2.5">
            <h3 className="text-sm font-semibold text-navy">Document</h3>
            <div className="flex items-center gap-2">
              {hasUnsavedChanges && (
                <>
                  <span className="text-xs text-amber-600">Unsaved changes</span>
                  <button
                    onClick={saveEdits}
                    className="rounded-lg bg-green-600 px-3 py-1 text-xs font-medium text-white hover:bg-green-700"
                  >
                    Save
                  </button>
                  <button
                    onClick={discardEdits}
                    className="rounded-lg bg-gray-200 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-300"
                  >
                    Discard
                  </button>
                </>
              )}
            </div>
          </div>
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={handleEditorInput}
            className="prose prose-sm max-w-none px-8 py-6 outline-none min-h-[400px] max-h-[600px] overflow-y-auto"
            style={{
              fontFamily: "'Times New Roman', 'Georgia', serif",
              fontSize: "14px",
              lineHeight: "1.7",
              color: "#1a2744",
            }}
          />
        </div>
      )}

      {/* View Original vs Current */}
      {!showCompare && originalText !== currentText && (
        <button
          onClick={() => setShowCompare(true)}
          className="flex items-center gap-2 text-sm text-accent hover:underline"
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
