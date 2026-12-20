export function PageSkeleton() {
  return (
    <div className="min-h-screen">
      <div className="h-16 border-b border-zinc-200/80 bg-white/80 dark:border-zinc-800/80 dark:bg-zinc-950/80" />
      <main className="mx-auto max-w-6xl animate-pulse px-4 py-8 sm:px-6">
        <div className="h-7 w-48 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-2 h-4 w-80 max-w-full rounded-lg bg-zinc-200/70 dark:bg-zinc-800/70" />

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="h-28 rounded-2xl bg-zinc-200/70 dark:bg-zinc-800/70" />
          <div className="h-28 rounded-2xl bg-zinc-200/70 dark:bg-zinc-800/70" />
          <div className="h-28 rounded-2xl bg-zinc-200/70 dark:bg-zinc-800/70" />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="h-44 rounded-2xl bg-zinc-200/60 dark:bg-zinc-800/60" />
          <div className="h-44 rounded-2xl bg-zinc-200/60 dark:bg-zinc-800/60" />
          <div className="h-44 rounded-2xl bg-zinc-200/60 dark:bg-zinc-800/60" />
        </div>
      </main>
    </div>
  );
}
