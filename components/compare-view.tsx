"use client";

import { useMemo } from "react";

interface CompareViewProps {
  originalText: string;
  currentText: string;
}

interface DiffLine {
  original: string;
  current: string;
  changed: boolean;
}

function computeDiff(original: string, current: string): DiffLine[] {
  const origLines = original.split("\n");
  const currLines = current.split("\n");
  const maxLen = Math.max(origLines.length, currLines.length);
  const diff: DiffLine[] = [];

  for (let i = 0; i < maxLen; i++) {
    const origLine = origLines[i] ?? "";
    const currLine = currLines[i] ?? "";
    diff.push({
      original: origLine,
      current: currLine,
      changed: origLine !== currLine,
    });
  }

  return diff;
}

export default function CompareView({ originalText, currentText }: CompareViewProps) {
  const diff = useMemo(
    () => computeDiff(originalText, currentText),
    [originalText, currentText]
  );

  const changeCount = diff.filter((d) => d.changed).length;

  return (
    <div className="rounded-r-4 border border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-900 shadow-sm">
      <div className="flex items-center justify-between border-b border-ink-200 dark:border-ink-800 px-4 py-3">
        <h3 className="text-sm font-semibold text-ink-900 dark:text-ink-100">Compare View</h3>
        <span className="rounded-full bg-oxblood-100 dark:bg-oxblood-500/15 px-2.5 py-0.5 text-xs font-medium text-oxblood-700 dark:text-oxblood-300">
          {changeCount} line{changeCount !== 1 ? "s" : ""} changed
        </span>
      </div>
      <div className="grid grid-cols-2 divide-x divide-ink-200 dark:divide-ink-800">
        <div className="p-1">
          <p className="px-3 py-1.5 text-xs font-medium uppercase tracking-wider text-ink-400 dark:text-ink-500">
            Original
          </p>
        </div>
        <div className="p-1">
          <p className="px-3 py-1.5 text-xs font-medium uppercase tracking-wider text-ink-400 dark:text-ink-500">
            Current
          </p>
        </div>
      </div>
      <div
        className="grid grid-cols-2 divide-x divide-ink-200 dark:divide-ink-800 overflow-y-auto"
        style={{ maxHeight: "500px" }}
      >
        <div className="p-3">
          <div className="space-y-0">
            {diff.map((line, i) => (
              <div
                key={i}
                className={`px-2 py-0.5 text-sm ${
                  line.changed ? "bg-red-50 dark:bg-red-500/10 text-red-800 dark:text-red-300 line-through" : "text-ink-700 dark:text-ink-200"
                }`}
                style={{ fontFamily: "'Times New Roman', 'Georgia', serif" }}
              >
                {line.original || "\u00A0"}
              </div>
            ))}
          </div>
        </div>
        <div className="p-3">
          <div className="space-y-0">
            {diff.map((line, i) => (
              <div
                key={i}
                className={`px-2 py-0.5 text-sm ${
                  line.changed ? "bg-yellow-100 dark:bg-oxblood-500/15 text-ink-900 dark:text-ink-100 font-medium" : "text-ink-700 dark:text-ink-200"
                }`}
                style={{ fontFamily: "'Times New Roman', 'Georgia', serif" }}
              >
                {line.current || "\u00A0"}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
