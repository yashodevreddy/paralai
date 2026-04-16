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
    <div className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
      <div className="flex items-center justify-between border-b border-stone-200 dark:border-zinc-800 px-4 py-3">
        <h3 className="text-sm font-semibold text-navy dark:text-zinc-100">Compare View</h3>
        <span className="rounded-full bg-amber-100 dark:bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300">
          {changeCount} line{changeCount !== 1 ? "s" : ""} changed
        </span>
      </div>
      <div className="grid grid-cols-2 divide-x divide-stone-200 dark:divide-zinc-800">
        <div className="p-1">
          <p className="px-3 py-1.5 text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-zinc-500">
            Original
          </p>
        </div>
        <div className="p-1">
          <p className="px-3 py-1.5 text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-zinc-500">
            Current
          </p>
        </div>
      </div>
      <div
        className="grid grid-cols-2 divide-x divide-stone-200 dark:divide-zinc-800 overflow-y-auto"
        style={{ maxHeight: "500px" }}
      >
        <div className="p-3">
          <div className="space-y-0">
            {diff.map((line, i) => (
              <div
                key={i}
                className={`px-2 py-0.5 text-sm ${
                  line.changed ? "bg-red-50 dark:bg-red-500/10 text-red-800 dark:text-red-300 line-through" : "text-slate-700 dark:text-zinc-200"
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
                  line.changed ? "bg-yellow-100 dark:bg-amber-500/15 text-navy dark:text-zinc-100 font-medium" : "text-slate-700 dark:text-zinc-200"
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
