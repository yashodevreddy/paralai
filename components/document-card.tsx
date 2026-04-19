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
  MEDIUM: "bg-oxblood-100 text-oxblood-700 dark:bg-oxblood-500/15 dark:text-oxblood-300",
  LOW: "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300",
  "": "bg-ink-100 text-ink-500 dark:bg-ink-800 dark:text-ink-400",
};

const riskBorderColors = {
  HIGH: "border-l-red-500",
  MEDIUM: "border-l-oxblood-500",
  LOW: "border-l-green-500",
  "": "border-l-ink-300 dark:border-l-ink-700",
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
      <div className={`group relative overflow-hidden rounded-r-4 border border-ink-200 border-l-4 ${riskBorderColors[riskLevel || ""]} bg-white p-4 shadow-card transition-all duration-200 hover:shadow-card-hover hover:border-ink-300 dark:border-ink-800 dark:bg-ink-900 dark:hover:border-ink-700`}
        style={{ transform: "translateY(0)", transition: "transform 0.2s, box-shadow 0.2s, border-color 0.2s" }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-oxblood-50 dark:bg-oxblood-500/15">
              <FileText className="h-4 w-4 text-oxblood-700 dark:text-oxblood-400" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-ink-900 group-hover:text-oxblood-700 truncate transition-colors dark:text-ink-100 dark:group-hover:text-oxblood-400">
                {cleanDisplayName(fileName)}
              </p>
              <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-500">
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
                className="rounded p-1 text-transparent transition-colors group-hover:text-ink-300 group-hover:hover:text-red-500 dark:group-hover:text-ink-600 dark:group-hover:hover:text-red-400"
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
            className="absolute inset-0 z-10 flex items-center justify-center rounded-r-4 bg-white/95 backdrop-blur-sm dark:bg-ink-900/95"
            onClick={cancelDelete}
          >
            <div className="text-center" onClick={(e) => e.stopPropagation()}>
              <p className="text-xs font-medium text-ink-600 dark:text-ink-300">Delete this document?</p>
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
                  className="btn-press rounded-lg px-3.5 py-1.5 text-xs font-medium text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-700 dark:text-ink-400 dark:hover:bg-ink-800 dark:hover:text-ink-200"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-3 flex items-center gap-1 text-xs text-ink-400 dark:text-ink-500">
          <Clock className="h-3 w-3" />
          {relativeTime(createdAt)}
        </div>
      </div>
    </Link>
  );
}
