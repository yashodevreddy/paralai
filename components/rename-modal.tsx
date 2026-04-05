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
        className="relative z-10 w-full max-w-md bg-white px-6 py-5 shadow-xl"
        style={{ borderRadius: "3px" }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          className="mb-4 text-base font-semibold tracking-tight"
          style={{ color: "#1a2744" }}
        >
          Rename
        </h2>

        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full border border-gray-300 px-3 py-2 text-sm outline-none transition-colors focus:border-gray-500"
          style={{
            color: "#1a2744",
            borderRadius: "2px",
            fontFamily:
              "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          }}
        />

        <div className="mt-4 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-sm text-gray-500 transition-colors hover:text-gray-700"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!value.trim()}
            className="px-4 py-1.5 text-sm font-medium text-white transition-colors disabled:opacity-40"
            style={{
              backgroundColor: "#1a2744",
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
