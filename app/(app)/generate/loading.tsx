export default function GenerateLoading() {
  return (
    <div className="animate-in space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="h-7 w-56 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
        <div className="h-4 w-80 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
      </div>

      {/* Path selector cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm"
          >
            <div className="h-12 w-12 animate-pulse rounded-xl bg-stone-100 dark:bg-zinc-800" />
            <div className="mt-4 h-5 w-3/4 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
            <div className="mt-2 space-y-2">
              <div className="h-3 w-full animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
              <div className="h-3 w-5/6 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
            </div>
            <div className="mt-4 h-4 w-32 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
          </div>
        ))}
      </div>
    </div>
  );
}
