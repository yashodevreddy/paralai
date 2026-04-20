"use client";

import { useState, useRef, useEffect } from "react";
import { Send, MessageSquare } from "lucide-react";
import { Message } from "@/lib/types";
import { cleanDisplayName } from "@/lib/clean-name";
import { stripMarkdown } from "@/lib/markdown";

interface ChatPanelProps {
  documentId: string;
  documentName?: string;
  documentType?: string;
  initialMessages?: Message[];
  /** When true, the panel stretches to fill its parent container instead of using a fixed max-height. Use this in tabbed layouts. */
  fillParent?: boolean;
}

const suggestedQuestions = [
  "What are the key risks in this document?",
  "Summarise the main obligations",
  "Are there any missing clauses?",
  "Explain the termination provisions",
];

export default function ChatPanel({ documentId, documentName, documentType, initialMessages = [], fillParent = false }: ChatPanelProps) {
  const cleanName = documentName ? cleanDisplayName(documentName) : undefined;
  const cleanType = documentType ? cleanDisplayName(documentType) : undefined;
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text?: string) => {
    const userMessage = (text || input).trim();
    if (!userMessage || isLoading) return;

    setInput("");
    setIsLoading(true);

    setMessages((prev) => [
      ...prev,
      { role: "user", content: userMessage, createdAt: new Date().toISOString() },
    ]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId, message: userMessage }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Chat failed");
      }

      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: stripMarkdown(data.response),
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Error: ${err instanceof Error ? err.message : "Something went wrong"}`,
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div
      className={`flex flex-col rounded-r-4 border border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-900 shadow-card ${
        fillParent ? "h-full" : ""
      }`}
    >
      <div className="flex items-center gap-2 border-b border-ink-200 dark:border-ink-800 px-4 py-3">
        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-oxblood-50 dark:bg-oxblood-500/15">
          <MessageSquare className="h-3.5 w-3.5 text-oxblood-700 dark:text-oxblood-400" />
        </div>
        <h3 className="text-sm font-semibold text-ink-900 dark:text-ink-100">
          {cleanType && cleanName
            ? `${cleanType}: ${cleanName}`
            : cleanName
              ? `Chat — ${cleanName}`
              : "Chat with Document"}
        </h3>
      </div>

      <div
        className="flex-1 overflow-y-auto p-4"
        style={fillParent ? undefined : { maxHeight: "400px" }}
      >
        {messages.length === 0 && (
          <div className="space-y-3 py-4">
            <p className="text-center text-sm text-ink-400 dark:text-ink-500">
              Ask questions about the document
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {suggestedQuestions.map((q) => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  className="btn-press rounded-full border border-ink-200 dark:border-ink-800 bg-ink-50 dark:bg-ink-800/50 px-3 py-1.5 text-xs text-ink-600 dark:text-ink-300 transition-colors hover:border-oxblood-700/30 dark:hover:border-oxblood-500/30 hover:bg-oxblood-50/50 dark:hover:bg-oxblood-500/15 hover:text-oxblood-700 dark:hover:text-oxblood-400"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`mb-3 ${msg.role === "user" ? "text-right" : "text-left"}`}
          >
            <div
              className={`inline-block max-w-[85%] rounded-xl px-4 py-2.5 text-sm ${
                msg.role === "user"
                  ? "bg-oxblood-700 text-white shadow-sm"
                  : "border-l-2 border-oxblood-700/30 dark:border-oxblood-500/30 bg-ink-50 dark:bg-ink-800/50 text-ink-800 dark:text-ink-200"
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="mb-3 text-left">
            <div className="inline-flex items-center gap-2 rounded-xl border-l-2 border-oxblood-700/30 dark:border-oxblood-500/30 bg-ink-50 dark:bg-ink-800/50 px-4 py-3">
              <span className="typing-dot" />
              <span className="typing-dot" />
              <span className="typing-dot" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-ink-200 dark:border-ink-800 p-3">
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about the document..."
            rows={1}
            className="flex-1 resize-none rounded-lg border border-ink-300 dark:border-ink-700 bg-white dark:bg-ink-900 px-3 py-2 text-sm text-ink-900 dark:text-ink-100 placeholder-ink-400 dark:placeholder:text-ink-600 transition-colors focus:border-oxblood-700 focus:outline-none focus:ring-2 focus:ring-oxblood-700/20"
          />
          <button
            onClick={() => sendMessage()}
            disabled={isLoading || !input.trim()}
            aria-label="Send message"
            className="btn-press rounded-lg bg-oxblood-700 px-3 py-2 text-white transition-all hover:bg-oxblood-600 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
