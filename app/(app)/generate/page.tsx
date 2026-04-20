"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FileText, PenTool, Loader2, ArrowRight, Send, Wand2, X } from "lucide-react";
import { Template, ExtractedContext, Document } from "@/lib/types";
import { stripMarkdown } from "@/lib/markdown";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

// Surface the actual server message when a response isn't JSON — e.g. Vercel's
// "An error occurred..." text page on function timeouts — instead of leaking a
// JSON.parse SyntaxError to the user.
async function readErrorMessage(res: Response, fallback: string): Promise<string> {
  const text = await res.text();
  try {
    const data = JSON.parse(text);
    if (data?.error) return data.error;
  } catch {
    // fall through
  }
  if (res.status === 504 || /timeout/i.test(text)) {
    return "The server took too long to respond. Try a shorter document or try again.";
  }
  return fallback;
}

function GenerateContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedPath, setSelectedPath] = useState<"A" | "B" | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [variableValues, setVariableValues] = useState<Record<string, string>>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamedText, setStreamedText] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const [prefilledContext, setPrefilledContext] = useState<ExtractedContext | null>(null);

  // Path B chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isChatting, setIsChatting] = useState(false);
  const [readyToGenerate, setReadyToGenerate] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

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

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Initialize chat with AI greeting when Path B is selected
  useEffect(() => {
    if (selectedPath === "B" && chatMessages.length === 0) {
      const greeting = prefilledContext
        ? `I see you're coming from a document review. I have some context: ${prefilledContext.documentType} between ${prefilledContext.parties.party1} and ${prefilledContext.parties.party2}, jurisdiction ${prefilledContext.jurisdiction}.\n\nWould you like me to draft a similar document with these details, or would you like to change anything?`
        : "What type of legal document do you need? Please include the parties involved, the purpose, and any specific terms you'd like.";
      setChatMessages([{ role: "assistant", content: greeting }]);
    }
  }, [selectedPath, prefilledContext, chatMessages.length]);

  const sendChatMessage = async () => {
    if (!chatInput.trim() || isChatting) return;

    const userMessage = chatInput.trim();
    const newMessages: ChatMessage[] = [...chatMessages, { role: "user", content: userMessage }];
    setChatMessages(newMessages);
    setChatInput("");
    setIsChatting(true);

    try {
      const res = await fetch("/api/generate/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });

      if (!res.ok) {
        throw new Error(await readErrorMessage(res, "Chat failed"));
      }

      const data = await res.json();
      setChatMessages([...newMessages, { role: "assistant", content: stripMarkdown(data.reply) }]);
      if (data.readyToGenerate) {
        setReadyToGenerate(true);
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : "Chat failed");
    } finally {
      setIsChatting(false);
    }
  };

  const cancelGenerate = () => {
    abortRef.current?.abort();
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setStreamedText("");
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const body: Record<string, unknown> = {
        generationPath: selectedPath,
      };

      if (selectedPath === "A") {
        body.templateId = selectedTemplateId;
        body.variables = variableValues;
      } else {
        // Build description from chat transcript
        const transcript = chatMessages
          .map((m) => `${m.role === "user" ? "Lawyer" : "Assistant"}: ${m.content}`)
          .join("\n\n");
        body.description = transcript;
        if (prefilledContext) {
          body.prefilledContext = prefilledContext;
        }
      }

      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      // Non-streaming error (validation, auth, rate limit) — server returns JSON.
      if (!res.ok) {
        throw new Error(await readErrorMessage(res, "Generation failed"));
      }

      if (!res.body) {
        throw new Error("No response body");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let doneDoc: Document | null = null;
      let errorMsg: string | null = null;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        // SSE events are separated by blank lines.
        const parts = buffer.split("\n\n");
        buffer = parts.pop() ?? "";
        for (const part of parts) {
          const line = part.split("\n").find((l) => l.startsWith("data: "));
          if (!line) continue;
          const payload = line.slice(6);
          try {
            const evt = JSON.parse(payload) as
              | { type: "delta"; text: string }
              | { type: "done"; document: Document }
              | { type: "error"; error: string; status?: number };
            if (evt.type === "delta") {
              setStreamedText((prev) => prev + evt.text);
            } else if (evt.type === "done") {
              doneDoc = evt.document;
            } else if (evt.type === "error") {
              errorMsg = evt.error;
            }
          } catch {
            // skip malformed event
          }
        }
      }

      if (errorMsg) throw new Error(errorMsg);
      if (doneDoc) {
        router.push(`/review/${doneDoc.id}`);
        return;
      }
      throw new Error("Stream ended without a document");
    } catch (err) {
      if ((err as Error)?.name === "AbortError") {
        // User cancelled — no alert.
      } else {
        alert(err instanceof Error ? err.message : "Generation failed");
      }
    } finally {
      setIsGenerating(false);
      abortRef.current = null;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink-900 dark:text-ink-100">Generate Document</h1>
        <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
          Create a legal document from a template or plain English description
        </p>
      </div>

      {/* Live streaming preview */}
      {isGenerating && (
        <div className="rounded-r-4 border border-oxblood-700/30 dark:border-oxblood-500/30 bg-white dark:bg-ink-900 shadow-sm">
          <div className="flex items-center justify-between border-b border-ink-100 dark:border-ink-800 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-oxblood-700 dark:text-oxblood-400" />
              <h3 className="text-sm font-semibold text-ink-900 dark:text-ink-100">
                Drafting document{streamedText ? ` — ${streamedText.length.toLocaleString()} chars` : "…"}
              </h3>
            </div>
            <button
              onClick={cancelGenerate}
              className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-ink-500 dark:text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800"
            >
              <X className="h-3.5 w-3.5" />
              Cancel
            </button>
          </div>
          <div
            className="max-h-[500px] overflow-y-auto whitespace-pre-wrap px-8 py-6 text-ink-800 dark:text-ink-100"
            style={{
              fontFamily: "'Times New Roman', 'Georgia', serif",
              fontSize: "14px",
              lineHeight: "1.7",
            }}
          >
            {streamedText || (
              <span className="text-ink-400 dark:text-ink-500 italic">
                Waiting for first token…
              </span>
            )}
          </div>
        </div>
      )}

      {/* Pre-filled context banner */}
      {prefilledContext && (
        <div className="rounded-r-4 border border-oxblood-700/20 dark:border-oxblood-500/30 bg-oxblood-700/5 dark:bg-oxblood-500/10 p-4">
          <p className="text-sm font-medium text-oxblood-700 dark:text-oxblood-400">
            Context carried from document review
          </p>
          <p className="mt-1 text-xs text-ink-600 dark:text-ink-300">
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
            className="group flex flex-col items-start rounded-r-4 border border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-6 shadow-sm text-left transition-all hover:border-oxblood-700/30 dark:hover:border-oxblood-500/30 hover:shadow-md"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <FileText className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-semibold text-ink-900 dark:text-ink-100">
              Path A: Use a Template
            </h3>
            <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
              Select a template, fill in variables, and generate a consistent document
            </p>
            <span className="mt-4 flex items-center gap-1 text-sm font-medium text-oxblood-700 dark:text-oxblood-400">
              Select template
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </button>

          <button
            onClick={() => setSelectedPath("B")}
            className="group flex flex-col items-start rounded-r-4 border border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-6 shadow-sm text-left transition-all hover:border-oxblood-700/30 dark:hover:border-oxblood-500/30 hover:shadow-md"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400">
              <PenTool className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-semibold text-ink-900 dark:text-ink-100">
              Path B: Describe What You Need
            </h3>
            <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
              Chat with the AI to describe what you need and it will draft the complete document
            </p>
            <span className="mt-4 flex items-center gap-1 text-sm font-medium text-oxblood-700 dark:text-oxblood-400">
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
            className="text-sm text-oxblood-700 dark:text-oxblood-400 hover:underline"
          >
            &larr; Back to path selection
          </button>

          {!selectedTemplate ? (
            <div className="rounded-r-4 border border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-6 shadow-sm">
              <h3 className="mb-4 text-sm font-semibold text-ink-900 dark:text-ink-100">
                Select a Template
              </h3>
              {templates.length === 0 ? (
                <p className="text-sm text-ink-500 dark:text-ink-400">
                  No templates available. Upload templates first in the Template Library.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {templates.map((tmpl) => (
                    <button
                      key={tmpl.id}
                      onClick={() => setSelectedTemplateId(tmpl.id)}
                      className="flex flex-col items-start rounded-lg border border-ink-200 dark:border-ink-800 p-4 text-left transition-all hover:border-oxblood-700/30 dark:hover:border-oxblood-500/30 hover:bg-oxblood-700/5 dark:hover:bg-oxblood-500/10"
                    >
                      <p className="text-sm font-medium text-ink-900 dark:text-ink-100">{tmpl.title}</p>
                      <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-400">
                        {tmpl.category} — {tmpl.variables.length} variables — v{tmpl.version}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-r-4 border border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-6 shadow-sm">
              <h3 className="mb-4 text-sm font-semibold text-ink-900 dark:text-ink-100">
                Fill in Variables for: {selectedTemplate.title}
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {selectedTemplate.variableSchema.map((field) => (
                  <div key={field.key}>
                    <label className="mb-1 block text-xs font-medium text-ink-600 dark:text-ink-300">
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
                      className="w-full rounded-lg border border-ink-300 dark:border-ink-700 px-3 py-2 text-sm text-ink-900 dark:text-ink-100 focus:border-oxblood-700 focus:outline-none"
                    />
                  </div>
                ))}
              </div>
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="mt-4 flex items-center gap-2 rounded-lg bg-oxblood-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-oxblood-700/90 disabled:opacity-50"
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

      {/* Path B: Guided Chat */}
      {selectedPath === "B" && (
        <div className="space-y-4">
          <button
            onClick={() => {
              setSelectedPath(null);
              setChatMessages([]);
              setChatInput("");
              setReadyToGenerate(false);
            }}
            className="text-sm text-oxblood-700 dark:text-oxblood-400 hover:underline"
          >
            &larr; Back to path selection
          </button>

          <div className="rounded-r-4 border border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-900 shadow-sm">
            <div className="border-b border-ink-100 dark:border-ink-800 px-4 py-3">
              <h3 className="text-sm font-semibold text-ink-900 dark:text-ink-100">
                Tell us what you need
              </h3>
              <p className="text-xs text-ink-500 dark:text-ink-400">
                Chat with the AI to describe your document. It will ask follow-up questions to get all the details right.
              </p>
            </div>

            {/* Chat messages */}
            <div className="max-h-[400px] overflow-y-auto p-4 space-y-3">
              {chatMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg px-4 py-2.5 text-sm ${
                      msg.role === "user"
                        ? "bg-oxblood-700 text-white"
                        : "bg-ink-100 dark:bg-ink-800 text-ink-800 dark:text-ink-200"
                    }`}
                    style={{ whiteSpace: "pre-wrap" }}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              {isChatting && (
                <div className="flex justify-start">
                  <div className="rounded-lg bg-ink-100 dark:bg-ink-800 px-4 py-2.5">
                    <Loader2 className="h-4 w-4 animate-spin text-ink-500 dark:text-ink-400" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Chat input */}
            {!readyToGenerate && (
              <div className="border-t border-ink-100 dark:border-ink-800 p-3">
                <div className="flex gap-2">
                  <textarea
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        sendChatMessage();
                      }
                    }}
                    placeholder="Describe the document you need..."
                    rows={2}
                    className="flex-1 resize-none rounded-lg border border-ink-300 dark:border-ink-700 px-3 py-2 text-sm text-ink-900 dark:text-ink-100 placeholder-ink-400 dark:placeholder:text-ink-600 focus:border-oxblood-700 focus:outline-none"
                  />
                  <button
                    onClick={sendChatMessage}
                    disabled={isChatting || !chatInput.trim()}
                    className="self-end rounded-lg bg-oxblood-700 p-2.5 text-white transition-colors hover:bg-oxblood-700/90 disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Generate button — appears when AI has enough info */}
          {readyToGenerate && (
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-oxblood-700 px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-oxblood-700/90 disabled:opacity-50"
            >
              {isGenerating ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Wand2 className="h-5 w-5" />
              )}
              Generate Document
            </button>
          )}

          {/* Manual generate option after a few messages */}
          {!readyToGenerate && chatMessages.filter(m => m.role === "user").length >= 2 && (
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="flex items-center gap-2 text-sm text-oxblood-700 dark:text-oxblood-400 hover:underline"
            >
              <Wand2 className="h-4 w-4" />
              I&apos;ve given enough detail — generate now
            </button>
          )}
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
          <Loader2 className="h-8 w-8 animate-spin text-oxblood-700" />
        </div>
      }
    >
      <GenerateContent />
    </Suspense>
  );
}
