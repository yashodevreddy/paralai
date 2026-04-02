"use client";

import { FileText, Users, MapPin, BookOpen, Calendar } from "lucide-react";

interface ExtractionPanelProps {
  documentType: string;
  parties: { party1: string; party2: string };
  jurisdiction: string;
  governingLaw: string;
  effectiveDate: string;
  summary: string;
}

export default function ExtractionPanel({
  documentType,
  parties,
  jurisdiction,
  governingLaw,
  effectiveDate,
  summary,
}: ExtractionPanelProps) {
  const fields = [
    { icon: FileText, label: "Document Type", value: documentType },
    { icon: Users, label: "Party 1", value: parties.party1 },
    { icon: Users, label: "Party 2", value: parties.party2 },
    { icon: MapPin, label: "Jurisdiction", value: jurisdiction },
    { icon: BookOpen, label: "Governing Law", value: governingLaw },
    { icon: Calendar, label: "Effective Date", value: effectiveDate },
  ];

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6">
      <h3 className="mb-4 text-lg font-semibold text-navy">Extracted Information</h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {fields.map((field) => {
          const Icon = field.icon;
          return (
            <div key={field.label} className="flex items-start gap-3">
              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                  {field.label}
                </p>
                <p className="mt-0.5 text-sm text-navy">
                  {field.value || "Not found"}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      {summary && (
        <div className="mt-5 rounded-lg bg-gray-50 p-4">
          <p className="mb-1 text-xs font-medium uppercase tracking-wider text-gray-500">
            Summary
          </p>
          <p className="text-sm leading-relaxed text-gray-700">{summary}</p>
        </div>
      )}
    </div>
  );
}
