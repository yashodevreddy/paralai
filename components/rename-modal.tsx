"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { cleanDisplayName } from "@/lib/clean-name";

interface RenameModalProps {
  isOpen: boolean;
  currentName: string;
  onSave: (newName: string) => void;
  onClose: () => void;
}

export default function RenameModal({
  isOpen,
  currentName,
  onSave,
  onClose,
}: RenameModalProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      const cleaned = cleanDisplayName(currentName);
      setValue(cleaned);
      // Auto-select all text after render
      requestAnimationFrame(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      });
    }
  }, [isOpen, currentName]);

  const handleSave = useCallback(() => {
    const trimmed = value.trim();
    if (trimmed) {
      onSave(trimmed);
    }
  }, [value, onSave]);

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
      className="fixed inset-0 z-50 flex items-center justify-center"
      onClick={onClose}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/40" />

      {/* Modal */}
      <div
        className="relative z-10 w-full max-w-md bg-white dark:bg-zinc-900 px-6 py-5 shadow-xl"
        style={{ borderRadius: "3px" }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="mb-4 text-base font-semibold tracking-tight text-navy dark:text-zinc-100">
          Rename
        </h2>

        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-navy dark:text-zinc-100 outline-none transition-colors focus:border-slate-500"
          style={{
            borderRadius: "2px",
            fontFamily:
              "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          }}
        />

        <div className="mt-4 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-sm text-slate-500 dark:text-zinc-400 transition-colors hover:text-slate-700 dark:hover:text-zinc-200"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!value.trim()}
            className="px-4 py-1.5 text-sm font-medium text-white transition-colors disabled:opacity-40"
            style={{
              backgroundColor: "#0f172a",
              borderRadius: "2px",
            }}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
