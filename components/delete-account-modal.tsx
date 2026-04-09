"use client";

import { useState, useEffect, useRef } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";

interface DeleteAccountModalProps {
  isOpen: boolean;
  userEmail: string;
  onClose: () => void;
  onDeleted: () => void;
}

export default function DeleteAccountModal({
  isOpen,
  userEmail,
  onClose,
  onDeleted,
}: DeleteAccountModalProps) {
  const [confirmEmail, setConfirmEmail] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setConfirmEmail("");
      setError("");
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [isOpen]);

  const emailMatches =
    confirmEmail.trim().toLowerCase() === userEmail.trim().toLowerCase();

  const handleDelete = async () => {
    if (!emailMatches || isDeleting) return;
    setIsDeleting(true);
    setError("");
    try {
      const res = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmEmail }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete account");
      }

      onDeleted();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete account");
      setIsDeleting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/50" />

      <div
        className="relative z-10 w-full max-w-md bg-white dark:bg-zinc-900 px-6 py-5 shadow-xl"
        style={{ borderRadius: "3px" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 dark:bg-red-500/15">
            <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
          </div>
          <div>
            <h2 className="text-base font-semibold tracking-tight text-navy dark:text-zinc-100">
              Delete your account
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
              This permanently deletes your account, all your documents,
              templates, and chat history. <strong>This cannot be undone.</strong>
            </p>
          </div>
        </div>

        <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-zinc-400">
          Type <span className="font-mono text-navy dark:text-zinc-200">{userEmail}</span> to confirm
        </label>
        <input
          ref={inputRef}
          type="email"
          value={confirmEmail}
          onChange={(e) => setConfirmEmail(e.target.value)}
          disabled={isDeleting}
          placeholder={userEmail}
          className="w-full border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-navy dark:text-zinc-100 outline-none transition-colors focus:border-red-500 disabled:opacity-50"
          style={{ borderRadius: "2px" }}
        />

        {error && (
          <p className="mt-2 text-xs text-red-600 dark:text-red-400">{error}</p>
        )}

        <div className="mt-5 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-1.5 text-sm text-slate-500 dark:text-zinc-400 transition-colors hover:text-slate-700 dark:hover:text-zinc-200 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            disabled={!emailMatches || isDeleting}
            className="flex items-center gap-2 px-4 py-1.5 text-sm font-medium text-white transition-colors disabled:opacity-40"
            style={{ backgroundColor: "#dc2626", borderRadius: "2px" }}
          >
            {isDeleting && <Loader2 className="h-3 w-3 animate-spin" />}
            {isDeleting ? "Deleting..." : "Delete account"}
          </button>
        </div>
      </div>
    </div>
  );
}
