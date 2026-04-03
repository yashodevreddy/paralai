"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ClipboardList,
  Check,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Assumption, RequiredInfo } from "@/lib/parse-assumptions";

interface AssumptionsPanelProps {
  assumptions: Assumption[];
  requiredInfo: RequiredInfo[];
  onAssumptionsChange?: (assumptions: Assumption[]) => void;
  onRequiredChange?: (requiredInfo: RequiredInfo[]) => void;
}

export default function AssumptionsPanel({
  assumptions,
  requiredInfo,
  onAssumptionsChange,
  onRequiredChange,
}: AssumptionsPanelProps) {
  const [assumptionsExpanded, setAssumptionsExpanded] = useState(true);
  const [requiredExpanded, setRequiredExpanded] = useState(true);

  const confirmedAssumptions = assumptions.filter((a) => a.confirmed).length;
  const confirmedRequired = requiredInfo.filter((r) => r.confirmed).length;

  const toggleAssumption = (id: number) => {
    const updated = assumptions.map((a) =>
      a.id === id ? { ...a, confirmed: !a.confirmed } : a
    );
    onAssumptionsChange?.(updated);
  };

  const toggleRequired = (id: number) => {
    const updated = requiredInfo.map((r) =>
      r.id === id ? { ...r, confirmed: !r.confirmed } : r
    );
    onRequiredChange?.(updated);
  };

  if (assumptions.length === 0 && requiredInfo.length === 0) return null;

  return (
    <div className="space-y-4">
      {/* Assumptions */}
      {assumptions.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50">
          <button
            onClick={() => setAssumptionsExpanded(!assumptionsExpanded)}
            className="flex w-full items-center justify-between px-4 py-3"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <h3 className="text-sm font-semibold text-amber-900">
                Assumptions
              </h3>
              <span className="rounded-full bg-amber-200 px-2 py-0.5 text-xs font-medium text-amber-800">
                {confirmedAssumptions}/{assumptions.length}
              </span>
            </div>
            {assumptionsExpanded ? (
              <ChevronUp className="h-4 w-4 text-amber-600" />
            ) : (
              <ChevronDown className="h-4 w-4 text-amber-600" />
            )}
          </button>
          {assumptionsExpanded && (
            <div className="border-t border-amber-200 px-4 py-3">
              <div className="space-y-2">
                {assumptions.map((a) => (
                  <div
                    key={a.id}
                    className={`rounded-lg border p-3 transition-colors ${
                      a.confirmed
                        ? "border-green-200 bg-green-50"
                        : "border-amber-100 bg-white"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => toggleAssumption(a.id)}
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                          a.confirmed
                            ? "border-green-500 bg-green-500 text-white"
                            : "border-gray-300 hover:border-amber-400"
                        }`}
                      >
                        {a.confirmed && <Check className="h-3 w-3" />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <span className="mb-1 inline-block rounded bg-amber-100 px-2 py-0.5 font-mono text-xs text-amber-800">
                          {a.marker}
                        </span>
                        <p className="mt-1 text-xs text-gray-500 break-words">{a.context}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Required Information */}
      {requiredInfo.length > 0 && (
        <div className="rounded-xl border border-blue-200 bg-blue-50">
          <button
            onClick={() => setRequiredExpanded(!requiredExpanded)}
            className="flex w-full items-center justify-between px-4 py-3"
          >
            <div className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-blue-600" />
              <h3 className="text-sm font-semibold text-blue-900">
                Required Info
              </h3>
              <span className="rounded-full bg-blue-200 px-2 py-0.5 text-xs font-medium text-blue-800">
                {confirmedRequired}/{requiredInfo.length}
              </span>
            </div>
            {requiredExpanded ? (
              <ChevronUp className="h-4 w-4 text-blue-600" />
            ) : (
              <ChevronDown className="h-4 w-4 text-blue-600" />
            )}
          </button>
          {requiredExpanded && (
            <div className="border-t border-blue-200 px-4 py-3">
              <div className="space-y-2">
                {requiredInfo.map((r) => (
                  <div
                    key={r.id}
                    className={`rounded-lg border p-3 transition-colors ${
                      r.confirmed
                        ? "border-green-200 bg-green-50"
                        : "border-blue-100 bg-white"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => toggleRequired(r.id)}
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                          r.confirmed
                            ? "border-green-500 bg-green-500 text-white"
                            : "border-gray-300 hover:border-blue-400"
                        }`}
                      >
                        {r.confirmed && <Check className="h-3 w-3" />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-700">{r.field}</p>
                        <p className="mt-1 text-xs text-gray-500 break-words">{r.context}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
