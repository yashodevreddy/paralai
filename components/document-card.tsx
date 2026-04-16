"use client";

import { useState } from "react";
import Link from "next/link";
import { FileText, Clock, Trash2 } from "lucide-react";
import { cleanDisplayName } from "@/lib/clean-name";

interface DocumentCardProps {
  id: string;
  fileName: string;
  documentType: string;
  riskLevel: "HIGH" | "MEDIUM" | "LOW" | "";
  createdAt: string;
  onDelete?: (id: string) => void;
}

const riskColors = {
  HIGH: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300",
  MEDIUM: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  LOW: "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300",
  "": "bg-stone-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400",
};

const riskBorderColors = {
  HIGH: "border-l-red-500",
  MEDIUM: "border-l-amber-500",
  LOW: "border-l-green-500",
  "": "border-l-stone-300 dark:border-l-zinc-700",
};

function relativeTime(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = now - then;

  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

export default function DocumentCard({
  id,
  fileName,
  documentType,
  riskLevel,
  createdAt,
  onDelete,
}: DocumentCardProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!showConfirm) {
      setShowConfirm(true);
      return;
    }

    setIsDeleting(true);
    try {
      const res = await fetch("/api/documents/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId: id }),
      });
      if (res.ok) {
        onDelete?.(id);
      }
    } catch {
      // ignore
    } finally {
      setIsDeleting(false);
      setShowConfirm(false);
    }
  };

  const cancelDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowConfirm(false);
  };

  return (
    <Link href={`/review/${id}`}>
      <div className={`group relative overflow-hidden rounded-2xl border border-stone-200 border-l-4 ${riskBorderColors[riskLevel || ""]} bg-white p-4 shadow-card transition-all duration-200 hover:shadow-card-hover hover:border-stone-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700`}
        style={{ transform: "translateY(0)", transition: "transform 0.2s, box-shadow 0.2s, border-color 0.2s" }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-light dark:bg-amber-500/15">
              <FileText className="h-4 w-4 text-accent dark:text-amber-400" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-navy group-hover:text-accent truncate transition-colors dark:text-zinc-100 dark:group-hover:text-amber-400">
                {cleanDisplayName(fileName)}
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-500">
                {cleanDisplayName(documentType) || "Unclassified"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {riskLevel && (
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${riskColors[riskLevel]}`}
              >
                {riskLevel}
              </span>
            )}
            {onDelete && (
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="rounded p-1 text-transparent transition-colors group-hover:text-stone-300 group-hover:hover:text-red-500 dark:group-hover:text-zinc-600 dark:group-hover:hover:text-red-400"
                title="Delete document"
                aria-label="Delete document"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {showConfirm && (
          <div
            className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-white/95 backdrop-blur-sm dark:bg-zinc-900/95"
            onClick={cancelDelete}
          >
            <div className="text-center" onClick={(e) => e.stopPropagation()}>
              <p className="text-xs font-medium text-slate-600 dark:text-zinc-300">Delete this document?</p>
              <div className="mt-2.5 flex items-center justify-center gap-2">
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="btn-press rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-red-700"
                >
                  {isDeleting ? "Deleting..." : "Delete"}
                </button>
                <button
                  onClick={cancelDelete}
                  className="btn-press rounded-lg px-3.5 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:bg-stone-100 hover:text-slate-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-3 flex items-center gap-1 text-xs text-slate-400 dark:text-zinc-500">
          <Clock className="h-3 w-3" />
          {relativeTime(createdAt)}
        </div>
      </div>
    </Link>
  );
}
