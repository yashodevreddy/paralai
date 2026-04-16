export default function DashboardLoading() {
  return (
    <div className="animate-in space-y-6">
      {/* Welcome header */}
      <div className="space-y-2">
        <div className="h-7 w-64 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
        <div className="h-4 w-40 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-card"
          >
            <div className="flex items-center gap-4">
              <div className="h-11 w-11 animate-pulse rounded-xl bg-stone-100 dark:bg-zinc-800" />
              <div className="space-y-2">
                <div className="h-6 w-12 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
                <div className="h-3 w-16 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Module cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="overflow-hidden rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-card"
          >
            <div className="h-1 bg-stone-100 dark:bg-zinc-800" />
            <div className="space-y-3 p-6">
              <div className="h-12 w-12 animate-pulse rounded-xl bg-stone-100 dark:bg-zinc-800" />
              <div className="h-5 w-32 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
              <div className="space-y-2">
                <div className="h-3 w-full animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
                <div className="h-3 w-4/5 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
              </div>
              <div className="h-4 w-24 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
