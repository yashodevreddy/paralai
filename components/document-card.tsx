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
  HIGH: "bg-red-100 text-red-700",
  MEDIUM: "bg-amber-100 text-amber-700",
  LOW: "bg-green-100 text-green-700",
  "": "bg-gray-100 text-gray-500",
};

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
      <div className="group relative rounded-xl border border-gray-200 bg-white p-4 transition-all hover:border-accent/30 hover:shadow-md">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <FileText className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-navy group-hover:text-accent truncate">
                {cleanDisplayName(fileName)}
              </p>
              <p className="mt-0.5 text-xs text-gray-500">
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
                className="rounded p-1 text-transparent transition-colors group-hover:text-gray-300 group-hover:hover:text-red-500"
                title="Delete document"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {showConfirm && (
          <div
            className="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-white/95"
            onClick={cancelDelete}
          >
            <div className="text-center" onClick={(e) => e.stopPropagation()}>
              <p className="text-xs text-gray-600">Delete this document?</p>
              <div className="mt-2 flex items-center justify-center gap-2">
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="px-3 py-1 text-xs font-medium text-white transition-colors"
                  style={{ backgroundColor: "#dc2626", borderRadius: "2px" }}
                >
                  {isDeleting ? "Deleting..." : "Delete"}
                </button>
                <button
                  onClick={cancelDelete}
                  className="px-3 py-1 text-xs text-gray-500 hover:text-gray-700"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-3 flex items-center gap-1 text-xs text-gray-400">
          <Clock className="h-3 w-3" />
          {new Date(createdAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </div>
      </div>
    </Link>
  );
}
