export default function SettingsLoading() {
  return (
    <div className="animate-in space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="h-7 w-32 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
        <div className="h-4 w-64 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
      </div>

      {/* Profile section */}
      <div className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-card">
        <div className="space-y-4">
          <div className="h-5 w-24 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
          <div className="space-y-2">
            <div className="h-3 w-20 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
            <div className="h-10 w-full animate-pulse rounded-lg bg-stone-100 dark:bg-zinc-800" />
          </div>
          <div className="space-y-2">
            <div className="h-3 w-24 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
            <div className="h-10 w-full animate-pulse rounded-lg bg-stone-100 dark:bg-zinc-800" />
          </div>
          <div className="space-y-2">
            <div className="h-3 w-16 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
            <div className="h-10 w-full animate-pulse rounded-lg bg-stone-100 dark:bg-zinc-800" />
          </div>
          <div className="h-10 w-32 animate-pulse rounded-lg bg-stone-100 dark:bg-zinc-800" />
        </div>
      </div>

      {/* Password section */}
      <div className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-card">
        <div className="space-y-3">
          <div className="h-5 w-32 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
          <div className="h-4 w-3/4 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
          <div className="h-10 w-40 animate-pulse rounded-lg bg-stone-100 dark:bg-zinc-800" />
        </div>
      </div>

      {/* Danger zone */}
      <div className="rounded-2xl border border-red-200 dark:border-red-900/40 bg-white dark:bg-zinc-900 p-6 shadow-card">
        <div className="space-y-3">
          <div className="h-5 w-28 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
          <div className="h-4 w-full animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
          <div className="h-10 w-36 animate-pulse rounded-lg bg-stone-100 dark:bg-zinc-800" />
        </div>
      </div>
    </div>
  );
}
