"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Loader2, Save, X } from "lucide-react";
import { DEFAULT_CATEGORIES } from "@/lib/types";

interface SaveTemplateModalProps {
  isOpen: boolean;
  defaultTitle?: string;
  defaultCategory?: string;
  onSave: (title: string, category: string) => Promise<void>;
  onClose: () => void;
}

export default function SaveTemplateModal({
  isOpen,
  defaultTitle = "",
  defaultCategory = "Other",
  onSave,
  onClose,
}: SaveTemplateModalProps) {
  const [title, setTitle] = useState(defaultTitle);
  const [category, setCategory] = useState(defaultCategory);
  const [isSaving, setIsSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTitle(defaultTitle);
      setCategory(defaultCategory);
      requestAnimationFrame(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      });
    }
  }, [isOpen, defaultTitle, defaultCategory]);

  const handleSave = useCallback(async () => {
    const trimmed = title.trim();
    if (!trimmed || isSaving) return;
    setIsSaving(true);
    try {
      await onSave(trimmed, category);
    } finally {
      setIsSaving(false);
    }
  }, [title, category, isSaving, onSave]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleSave();
      } else if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    },
    [handleSave, onClose]
  );

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/40" />

      <div
        className="relative z-10 w-full max-w-md rounded-r-4 border border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-900 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-ink-200 dark:border-ink-800 px-5 py-4">
          <h2 className="text-base font-semibold text-ink-900 dark:text-ink-100">
            Save as Template
          </h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-ink-400 dark:text-ink-500 hover:bg-ink-100 dark:hover:bg-ink-800 hover:text-ink-900 dark:hover:text-ink-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 px-5 py-4">
          <p className="text-xs text-ink-500 dark:text-ink-400">
            Save the current document as a reusable template in My Templates.
          </p>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-600 dark:text-ink-300">
              Template Name
            </label>
            <input
              ref={inputRef}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g., Standard NDA"
              className="w-full rounded-lg border border-ink-300 dark:border-ink-700 bg-white dark:bg-ink-900 px-3 py-2 text-sm text-ink-900 dark:text-ink-100 placeholder:text-ink-400 dark:placeholder:text-ink-600 focus:border-oxblood-700 focus:outline-none focus:ring-1 focus:ring-oxblood-700"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-600 dark:text-ink-300">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-ink-300 dark:border-ink-700 bg-white dark:bg-ink-900 px-3 py-2 text-sm text-ink-900 dark:text-ink-100 focus:border-oxblood-700 focus:outline-none focus:ring-1 focus:ring-oxblood-700"
            >
              {DEFAULT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-ink-200 dark:border-ink-800 px-5 py-4">
          <button
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm text-ink-600 dark:text-ink-300 hover:bg-ink-100 dark:hover:bg-ink-800"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving || !title.trim()}
            className="flex items-center gap-2 rounded-lg bg-oxblood-700 px-4 py-2 text-sm font-semibold text-white hover:bg-oxblood-700/90 disabled:opacity-50"
          >
            {isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
