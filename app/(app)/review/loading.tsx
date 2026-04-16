export default function ReviewLoading() {
  return (
    <div className="animate-in space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="h-7 w-48 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
        <div className="h-4 w-72 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
      </div>

      {/* Upload zone */}
      <div className="h-44 animate-pulse rounded-2xl border border-dashed border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900" />

      {/* Grid header */}
      <div className="h-5 w-40 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />

      {/* Document cards */}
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
            <div className="mt-4 flex items-center gap-2">
              <div className="h-5 w-20 animate-pulse rounded-full bg-stone-100 dark:bg-zinc-800" />
              <div className="h-3 w-16 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
