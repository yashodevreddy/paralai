"use client";

import { ShieldAlert, ShieldCheck, Shield, Loader2 } from "lucide-react";
import { RiskFlag } from "@/lib/types";

interface RiskSummaryProps {
  riskLevel: "HIGH" | "MEDIUM" | "LOW" | "";
  riskFlags: RiskFlag[];
  isLoading?: boolean;
  onAnalyse?: () => void;
}

const riskConfig = {
  HIGH: {
    bg: "bg-red-50",
    border: "border-red-200",
    text: "text-red-700",
    badge: "bg-red-100 text-red-700",
    icon: ShieldAlert,
    label: "High Risk",
  },
  MEDIUM: {
    bg: "bg-amber-50",
    border: "border-amber-200",
    text: "text-amber-700",
    badge: "bg-amber-100 text-amber-700",
    icon: Shield,
    label: "Medium Risk",
  },
  LOW: {
    bg: "bg-green-50",
    border: "border-green-200",
    text: "text-green-700",
    badge: "bg-green-100 text-green-700",
    icon: ShieldCheck,
    label: "Low Risk",
  },
};

function SeverityBadge({ severity }: { severity: "HIGH" | "MEDIUM" | "LOW" }) {
  const config = riskConfig[severity];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${config.badge}`}>
      {severity}
    </span>
  );
}

export default function RiskSummary({
  riskLevel,
  riskFlags,
  isLoading,
  onAnalyse,
}: RiskSummaryProps) {
  if (!riskLevel && !isLoading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h3 className="mb-3 text-lg font-semibold text-navy">Risk Analysis</h3>
        <p className="mb-4 text-sm text-gray-500">
          Run AI risk analysis to identify potential issues in this document.
        </p>
        {onAnalyse && (
          <button
            onClick={onAnalyse}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent/90"
          >
            Analyse Document
          </button>
        )}
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex items-center gap-3">
          <Loader2 className="h-5 w-5 animate-spin text-accent" />
          <p className="text-sm text-gray-600">Analysing document for risks...</p>
        </div>
      </div>
    );
  }

  const config = riskConfig[riskLevel as "HIGH" | "MEDIUM" | "LOW"];
  const Icon = config.icon;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6">
      <h3 className="mb-4 text-lg font-semibold text-navy">Risk Analysis</h3>

      <div className={`mb-5 flex items-center gap-3 rounded-lg border p-4 ${config.bg} ${config.border}`}>
        <Icon className={`h-6 w-6 ${config.text}`} />
        <div>
          <p className={`text-sm font-semibold ${config.text}`}>{config.label}</p>
          <p className="text-xs text-gray-600">
            {riskFlags.length} issue{riskFlags.length !== 1 ? "s" : ""} identified
          </p>
        </div>
      </div>

      {riskFlags.length > 0 && (
        <div className="space-y-3">
          {riskFlags.map((flag, index) => (
            <div
              key={index}
              className="rounded-lg border border-gray-100 bg-gray-50 p-4"
            >
              <div className="mb-2 flex items-center gap-2">
                <SeverityBadge severity={flag.severity} />
                <span className="text-sm font-medium text-navy">{flag.clause}</span>
              </div>
              <p className="mb-1 text-sm text-gray-700">{flag.issue}</p>
              <p className="text-sm text-accent">
                <span className="font-medium">Recommendation:</span>{" "}
                {flag.recommendation}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
