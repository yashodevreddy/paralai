"use client";

import { ShieldAlert, ShieldCheck, Shield, Loader2, RefreshCw } from "lucide-react";
import { RiskFlag } from "@/lib/types";

interface RiskSummaryProps {
  riskLevel: "HIGH" | "MEDIUM" | "LOW" | "";
  riskFlags: RiskFlag[];
  isLoading?: boolean;
  onAnalyse?: () => void;
}

const riskConfig = {
  HIGH: {
    bg: "bg-red-50 dark:bg-red-500/10",
    border: "border-red-200 dark:border-red-500/30",
    text: "text-red-700 dark:text-red-300",
    badge: "bg-red-100 dark:bg-red-500/15 text-red-700 dark:text-red-300",
    leftBorder: "border-l-red-500",
    icon: ShieldAlert,
    label: "High Risk",
  },
  MEDIUM: {
    bg: "bg-oxblood-50 dark:bg-oxblood-500/10",
    border: "border-oxblood-200 dark:border-oxblood-500/30",
    text: "text-oxblood-700 dark:text-oxblood-300",
    badge: "bg-oxblood-100 dark:bg-oxblood-500/15 text-oxblood-700 dark:text-oxblood-300",
    leftBorder: "border-l-oxblood-500",
    icon: Shield,
    label: "Medium Risk",
  },
  LOW: {
    bg: "bg-green-50 dark:bg-green-500/10",
    border: "border-green-200 dark:border-green-500/30",
    text: "text-green-700 dark:text-green-300",
    badge: "bg-green-100 dark:bg-green-500/15 text-green-700 dark:text-green-300",
    leftBorder: "border-l-green-500",
    icon: ShieldCheck,
    label: "Low Risk",
  },
};

const severityBorderColors = {
  HIGH: "border-l-red-500",
  MEDIUM: "border-l-oxblood-500",
  LOW: "border-l-green-500",
};

function SeverityBadge({ severity }: { severity: "HIGH" | "MEDIUM" | "LOW" }) {
  const config = riskConfig[severity];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${config.badge}`}>
      {severity}
    </span>
  );
}

function RiskPills({ flags }: { flags: RiskFlag[] }) {
  const counts = { HIGH: 0, MEDIUM: 0, LOW: 0 };
  flags.forEach((f) => { if (f.severity in counts) counts[f.severity as keyof typeof counts]++; });
  return (
    <div className="flex items-center gap-2">
      {counts.HIGH > 0 && (
        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 dark:bg-red-500/15 px-2 py-0.5 text-xs font-medium text-red-700 dark:text-red-300">
          <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
          {counts.HIGH} High
        </span>
      )}
      {counts.MEDIUM > 0 && (
        <span className="inline-flex items-center gap-1 rounded-full bg-oxblood-100 dark:bg-oxblood-500/15 px-2 py-0.5 text-xs font-medium text-oxblood-700 dark:text-oxblood-300">
          <span className="h-1.5 w-1.5 rounded-full bg-oxblood-500" />
          {counts.MEDIUM} Medium
        </span>
      )}
      {counts.LOW > 0 && (
        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 dark:bg-green-500/15 px-2 py-0.5 text-xs font-medium text-green-700 dark:text-green-300">
          <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
          {counts.LOW} Low
        </span>
      )}
    </div>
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
      <div className="rounded-r-4 border border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-6 shadow-card">
        <h3 className="mb-3 text-lg font-semibold text-ink-900 dark:text-ink-100">Risk Analysis</h3>
        <p className="mb-4 text-sm text-ink-500 dark:text-ink-400">
          Run AI risk analysis to identify potential issues in this document.
        </p>
        {onAnalyse && (
          <button
            onClick={onAnalyse}
            className="btn-press rounded-lg bg-oxblood-700 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-oxblood-600"
          >
            Analyse Document
          </button>
        )}
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="rounded-r-4 border border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-6 shadow-card">
        <div className="flex items-center gap-3">
          <Loader2 className="h-5 w-5 animate-spin text-oxblood-700 dark:text-oxblood-400" />
          <p className="text-sm text-ink-600 dark:text-ink-300">Analysing document for risks...</p>
        </div>
      </div>
    );
  }

  const config = riskConfig[riskLevel as "HIGH" | "MEDIUM" | "LOW"];
  const Icon = config.icon;

  return (
    <div className="animate-in rounded-r-4 border border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-6 shadow-card">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-ink-900 dark:text-ink-100">Risk Analysis</h3>
        <div className="flex items-center gap-3">
          <RiskPills flags={riskFlags} />
          {onAnalyse && (
            <button
              onClick={onAnalyse}
              className="btn-press flex items-center gap-1.5 rounded-lg border border-ink-300 dark:border-ink-700 px-3 py-1.5 text-xs font-medium text-ink-600 dark:text-ink-300 hover:bg-ink-100 dark:hover:bg-ink-800 hover:text-ink-900 dark:hover:text-ink-100"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Re-analyse
            </button>
          )}
        </div>
      </div>

      <div className={`mb-5 flex items-center gap-4 rounded-xl border p-4 ${config.bg} ${config.border}`}>
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${config.bg}`}>
          <Icon className={`h-7 w-7 ${config.text}`} />
        </div>
        <div>
          <p className={`text-base font-semibold ${config.text}`}>{config.label}</p>
          <p className="text-xs text-ink-600 dark:text-ink-300">
            {riskFlags.length} issue{riskFlags.length !== 1 ? "s" : ""} identified
          </p>
        </div>
      </div>

      {riskFlags.length > 0 && (
        <div className="space-y-3">
          {riskFlags.map((flag, index) => (
            <div
              key={index}
              className={`rounded-xl border border-ink-100 dark:border-ink-800 border-l-4 ${severityBorderColors[flag.severity] || "border-l-ink-300"} bg-ink-50/50 dark:bg-ink-800/50 p-4`}
            >
              <div className="mb-2 flex items-center gap-2">
                <SeverityBadge severity={flag.severity} />
                <span className="text-sm font-medium text-ink-900 dark:text-ink-100">{flag.clause}</span>
              </div>
              <p className="mb-2 text-sm text-ink-700 dark:text-ink-200">{flag.issue}</p>
              <div className="rounded-lg border-l-2 border-oxblood-700/40 dark:border-oxblood-500/40 bg-oxblood-50/30 dark:bg-oxblood-500/10 px-3 py-2">
                <p className="text-sm text-ink-700 dark:text-ink-200">
                  <span className="font-medium text-oxblood-700 dark:text-oxblood-400">Recommendation:</span>{" "}
                  {flag.recommendation}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
