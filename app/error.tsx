"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCw } from "lucide-react";
import * as Sentry from "@sentry/nextjs";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
    console.error("App error boundary:", error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center px-4">
      <AlertTriangle className="mb-4 h-12 w-12 text-oxblood-500/70" />
      <h1 className="text-3xl font-bold text-ink-900 dark:text-ink-100">
        Something went wrong
      </h1>
      <p className="mt-2 max-w-md text-sm text-ink-500 dark:text-ink-400">
        An unexpected error interrupted this page. Your work hasn&apos;t been lost — try again, or reload the page.
      </p>
      {error.digest && (
        <p className="mt-2 font-mono text-xs text-ink-400 dark:text-ink-500">
          Reference: {error.digest}
        </p>
      )}
      <button
        type="button"
        onClick={reset}
        className="mt-6 flex items-center gap-2 rounded-lg bg-oxblood-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-oxblood-700/90"
      >
        <RotateCw className="h-4 w-4" />
        Try again
      </button>
    </div>
  );
}
