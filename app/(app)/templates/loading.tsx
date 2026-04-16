export default function TemplatesLoading() {
  return (
    <div className="animate-in space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-7 w-48 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
          <div className="h-4 w-56 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
        </div>
        <div className="h-10 w-24 animate-pulse rounded-lg bg-stone-100 dark:bg-zinc-800" />
      </div>

      {/* Tab toggle */}
      <div className="flex gap-1 rounded-xl border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-900/50 p-1">
        <div className="h-9 flex-1 animate-pulse rounded-lg bg-stone-100 dark:bg-zinc-800" />
        <div className="h-9 flex-1 animate-pulse rounded-lg bg-stone-100 dark:bg-zinc-800" />
      </div>

      {/* Category chips */}
      <div className="flex items-center gap-2 overflow-hidden">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="h-8 w-20 animate-pulse rounded-lg bg-stone-100 dark:bg-zinc-800"
          />
        ))}
      </div>

      {/* Search */}
      <div className="h-10 w-full animate-pulse rounded-lg bg-stone-100 dark:bg-zinc-800" />

      {/* Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-card"
          >
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 animate-pulse rounded-lg bg-stone-100 dark:bg-zinc-800" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-4/5 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <div className="h-8 flex-1 animate-pulse rounded-lg bg-stone-100 dark:bg-zinc-800" />
              <div className="h-8 w-20 animate-pulse rounded-lg bg-stone-100 dark:bg-zinc-800" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
