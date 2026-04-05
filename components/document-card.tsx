"use client";

import Link from "next/link";
import { FileText, Clock } from "lucide-react";

function cleanDisplayName(name: string): string {
  let clean = name
    .replace(/^\d{10,}-/, "")       // strip timestamp prefix (e.g., 1775192909491-)
    .replace(/\*\*/g, "")           // strip bold markers
    .replace(/\*/g, "")             // strip italic markers
    .replace(/\|/g, "")             // strip pipe characters
    .replace(/^#+\s*/gm, "")        // strip heading markers
    .replace(/`/g, "")              // strip backticks
    .replace(/---/g, "")            // strip horizontal rules
    .replace(/\.[^.]+$/, "")        // strip file extension
    .replace(/\s{2,}/g, " ")        // collapse whitespace
    .trim();
  return clean || name;
}

interface DocumentCardProps {
  id: string;
  fileName: string;
  documentType: string;
  riskLevel: "HIGH" | "MEDIUM" | "LOW" | "";
  createdAt: string;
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
}: DocumentCardProps) {
  return (
    <Link href={`/review/${id}`}>
      <div className="group rounded-xl border border-gray-200 bg-white p-4 transition-all hover:border-accent/30 hover:shadow-md">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            <FileText className="mt-0.5 h-5 w-5 text-accent" />
            <div>
              <p className="text-sm font-medium text-navy group-hover:text-accent">
                {cleanDisplayName(fileName)}
              </p>
              <p className="mt-0.5 text-xs text-gray-500">
                {documentType || "Unclassified"}
              </p>
            </div>
          </div>
          {riskLevel && (
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${riskColors[riskLevel]}`}
            >
              {riskLevel}
            </span>
          )}
        </div>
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
