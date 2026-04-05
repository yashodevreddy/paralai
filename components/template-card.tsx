"use client";

import Link from "next/link";
import { FileCode, Tag, Variable } from "lucide-react";
import { cleanDisplayName } from "@/lib/clean-name";

interface TemplateCardProps {
  id: string;
  title: string;
  category: string;
  variableCount: number;
  version: number;
}

const categoryColors: Record<string, string> = {
  NDA: "bg-blue-100 text-blue-700",
  "Employment Agreement": "bg-purple-100 text-purple-700",
  "Shareholder Agreement": "bg-teal-100 text-teal-700",
  "Service Agreement": "bg-orange-100 text-orange-700",
  Other: "bg-gray-100 text-gray-600",
};

export default function TemplateCard({
  id,
  title,
  category,
  variableCount,
  version,
}: TemplateCardProps) {
  return (
    <Link href={`/templates/${id}`}>
      <div className="group rounded-xl border border-gray-200 bg-white p-4 transition-all hover:border-accent/30 hover:shadow-md">
        <div className="flex items-start gap-3">
          <FileCode className="mt-0.5 h-5 w-5 text-accent" />
          <div className="flex-1">
            <p className="text-sm font-medium text-navy group-hover:text-accent">
              {cleanDisplayName(title)}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  categoryColors[category] || categoryColors.Other
                }`}
              >
                <Tag className="h-3 w-3" />
                {category}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-600">
                <Variable className="h-3 w-3" />
                {variableCount} variable{variableCount !== 1 ? "s" : ""}
              </span>
              <span className="text-xs text-gray-400">v{version}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
