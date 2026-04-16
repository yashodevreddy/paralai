export default function ReviewDetailLoading() {
  return (
    <div className="animate-in space-y-6">
      {/* Back link */}
      <div className="h-4 w-32 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />

      {/* Document header */}
      <div className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-card">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-3">
            <div className="h-6 w-3/4 animate-pulse rounded bg-stone-100 dark:bg-zinc-800" />
            <div className="flex flex-wrap items-center gap-2">
              <div className="h-6 w-24 animate-pulse rounded-full bg-stone-100 dark:bg-zinc-800" />
              <div className="h-6 w-32 animate-pulse rounded-full bg-stone-100 dark:bg-zinc-800" />
              <div className="h-6 w-20 animate-pulse rounded-full bg-stone-100 dark:bg-zinc-800" />
            </div>
          </div>
          <div className="flex gap-2">
            <div className="h-9 w-24 animate-pulse rounded-lg bg-stone-100 dark:bg-zinc-800" />
            <div className="h-9 w-9 animate-pulse rounded-lg bg-stone-100 dark:bg-zinc-800" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-xl border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-900/50 p-1">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-9 flex-1 animate-pulse rounded-lg bg-stone-100 dark:bg-zinc-800"
          />
        ))}
      </div>

      {/* Body */}
      <div className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-card">
        <div className="space-y-3">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="h-4 animate-pulse rounded bg-stone-100 dark:bg-zinc-800"
              style={{ width: `${70 + ((i * 13) % 30)}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
